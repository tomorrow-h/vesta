<?php

namespace App\Services;

use App\Entities\PageContent;
use App\Enums\PageContentStatus;
use App\Repositories\PageContentRepository;
use RuntimeException;

class PageContentService
{
    /**
     * Các khu vực nội dung được phép quản lý.
     */
    public const ALLOWED_KEYS = [
        'home_banner' => 'Banner trang chủ',
        'home_intro' => 'Giới thiệu ngắn trang chủ',
        'home_banner_en' => 'Banner trang chủ (tiếng Anh)',
        'home_intro_en' => 'Giới thiệu ngắn trang chủ (tiếng Anh)',
        'home_cta' => 'Khối kêu gọi liên hệ',
        'contact_info' => 'Thông tin liên hệ',
        'about' => 'Trang giới thiệu',
        'site_info' => 'Thông tin công ty & logo',
    ];

    /** Các khu vực lưu nội dung dạng JSON (nhiều trường). */
    private const JSON_KEYS = ['contact_info', 'site_info'];

    public function __construct(
        private PageContentRepository $pages,
        private ?CloudinaryService $cloudinary = null
    ) {
    }

    /** Lấy nội dung công khai — chỉ trả về bản published. */
    public function getPublic(string $key): PageContent
    {
        $page = $this->pages->findByPageKey($this->assertKey($key));

        if (!$page || $page->status !== PageContentStatus::PUBLISHED) {
            throw new RuntimeException('Không tìm thấy nội dung.', 404);
        }

        return $page;
    }

    /** Lấy nhiều khu vực một lúc, bỏ qua khu vực chưa có / chưa xuất bản. */
    public function getPublicMany(array $keys): array
    {
        $result = [];

        foreach ($keys as $key) {
            $key = trim((string) $key);
            if (!isset(self::ALLOWED_KEYS[$key])) {
                continue;
            }
            $page = $this->pages->findByPageKey($key);
            if ($page && $page->status === PageContentStatus::PUBLISHED) {
                $result[$key] = $page;
            }
        }

        return $result;
    }

    /** Danh sách cho admin, gồm cả khu vực chưa được tạo. */
    public function listForAdmin(): array
    {
        $items = [];

        foreach (self::ALLOWED_KEYS as $key => $label) {
            $items[] = [
                'pageKey' => $key,
                'label' => $label,
                'page' => $this->pages->findByPageKey($key),
            ];
        }

        return $items;
    }

    public function getForAdmin(string $key): ?PageContent
    {
        return $this->pages->findByPageKey($this->assertKey($key));
    }

    /** Tạo mới nếu chưa có, ngược lại cập nhật. */
    public function save(string $key, array $data, int $adminId): PageContent
    {
        $key = $this->assertKey($key);

        $title = trim((string) ($data['title'] ?? ''));
        $content = (string) ($data['content'] ?? '');
        $metaTitle = trim((string) ($data['meta_title'] ?? ''));
        $metaDescription = trim((string) ($data['meta_description'] ?? ''));
        $imagePath = trim((string) ($data['image_path'] ?? ''));

        $errors = [];
        if ($title === '') {
            $errors['title'] = 'Vui lòng nhập tiêu đề.';
        } elseif (mb_strlen($title) > 250) {
            $errors['title'] = 'Tiêu đề tối đa 250 ký tự.';
        }
        if (mb_strlen($metaTitle) > 255) {
            $errors['meta_title'] = 'Meta title tối đa 255 ký tự.';
        }
        if (mb_strlen($metaDescription) > 500) {
            $errors['meta_description'] = 'Meta description tối đa 500 ký tự.';
        }
        if ($imagePath !== '' && !preg_match('#^(https?://|/)#', $imagePath)) {
            $errors['image_path'] = 'Đường dẫn ảnh không hợp lệ.';
        }
        if (in_array($key, self::JSON_KEYS, true) && $content !== '') {
            $json = json_decode($content, true);
            if (!is_array($json)) {
                $errors['content'] = 'Nội dung phải là JSON hợp lệ.';
            } else {
                $errors += $this->validateInfoFields($json);
                // Chuẩn hoá: chỉ giữ các trường cho phép, cắt khoảng trắng
                $content = json_encode($this->cleanInfoFields($key, $json), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            }
        }
        if ($errors) {
            throw new ValidationException($errors);
        }

        $status = PageContentStatus::tryFrom((string) ($data['status'] ?? 'published'));
        if (!$status) {
            throw new ValidationException(['status' => 'Trạng thái phải là draft hoặc published.']);
        }

        $page = $this->pages->findByPageKey($key);

        if ($page) {
            $page->title = $title;
            $page->content = $content;
            $page->imagePath = $imagePath !== '' ? $imagePath : null;
            $page->metaTitle = $metaTitle !== '' ? $metaTitle : null;
            $page->metaDescription = $metaDescription !== '' ? $metaDescription : null;
            $page->status = $status;
            $page->updatedBy = $adminId;
            $this->pages->update($page);
        } else {
            $this->pages->create(new PageContent(
                pageKey: $key,
                title: $title,
                content: $content,
                imagePath: $imagePath !== '' ? $imagePath : null,
                metaTitle: $metaTitle !== '' ? $metaTitle : null,
                metaDescription: $metaDescription !== '' ? $metaDescription : null,
                status: $status,
                updatedBy: $adminId
            ));
        }

        return $this->pages->findByPageKey($key);
    }

    /** Upload ảnh (banner...) lên Cloudinary, trả về URL để lưu vào image_path. */
    public function uploadImage(array $file): string
    {
        if (!$this->cloudinary) {
            throw new RuntimeException('Chưa cấu hình dịch vụ upload ảnh.', 500);
        }

        $uploaded = $this->cloudinary->uploadImage($file, 'pages');

        return $uploaded['url'];
    }

    private const INFO_FIELDS = [
        'contact_info' => ['address', 'phone', 'email', 'hours', 'map'],
        'site_info' => ['company_name', 'slogan', 'hotline', 'email', 'address', 'facebook', 'zalo', 'youtube', 'footer_text'],
    ];

    private function cleanInfoFields(string $key, array $json): array
    {
        $clean = [];
        foreach (self::INFO_FIELDS[$key] as $field) {
            $clean[$field] = trim((string) ($json[$field] ?? ''));
        }
        return $clean;
    }

    /** Validate các trường thông tin công ty / liên hệ. */
    private function validateInfoFields(array $json): array
    {
        $errors = [];
        $get = fn(string $k) => trim((string) ($json[$k] ?? ''));

        if (array_key_exists('company_name', $json)) {
            if ($get('company_name') === '') {
                $errors['company_name'] = 'Vui lòng nhập tên công ty.';
            } elseif (mb_strlen($get('company_name')) > 150) {
                $errors['company_name'] = 'Tên công ty tối đa 150 ký tự.';
            }
        }
        foreach (['phone', 'hotline'] as $k) {
            if ($get($k) !== '' && !preg_match('/^(\+84|0)[0-9 .]{8,13}$/', $get($k))) {
                $errors[$k] = 'Số điện thoại không hợp lệ.';
            }
        }
        if ($get('email') !== '' && !filter_var($get('email'), FILTER_VALIDATE_EMAIL)) {
            $errors['email'] = 'Email không hợp lệ.';
        }
        foreach (['facebook', 'zalo', 'youtube', 'map'] as $k) {
            if ($get($k) !== '' && !preg_match('#^https://#', $get($k))) {
                $errors[$k] = 'Đường dẫn phải bắt đầu bằng https://';
            }
        }
        foreach (['address', 'slogan', 'hours'] as $k) {
            if (mb_strlen($get($k)) > 255) {
                $errors[$k] = 'Tối đa 255 ký tự.';
            }
        }
        if (mb_strlen($get('footer_text')) > 1000) {
            $errors['footer_text'] = 'Tối đa 1000 ký tự.';
        }

        return $errors;
    }

    private function assertKey(string $key): string
    {
        if (!isset(self::ALLOWED_KEYS[$key])) {
            throw new RuntimeException('Khu vực nội dung không tồn tại.', 404);
        }

        return $key;
    }
}
