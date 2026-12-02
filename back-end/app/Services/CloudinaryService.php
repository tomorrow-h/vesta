<?php

namespace App\Services;

use Cloudinary\Cloudinary;
use RuntimeException;
use Throwable;

class CloudinaryService
{
    private Cloudinary $cloudinary;

    private const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

    private const ALLOWED_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
    ];

    public function __construct()
    {
        $cloudName = $_ENV['CLOUDINARY_CLOUD_NAME'] ?? '';
        $apiKey = $_ENV['CLOUDINARY_API_KEY'] ?? '';
        $apiSecret = $_ENV['CLOUDINARY_API_SECRET'] ?? '';

        if (!$cloudName || !$apiKey || !$apiSecret) {
            throw new RuntimeException(
                'Cloudinary chưa được cấu hình.'
            );
        }

        $this->cloudinary = new Cloudinary([
            'cloud' => [
                'cloud_name' => $cloudName,
                'api_key' => $apiKey,
                'api_secret' => $apiSecret,
            ],
            'url' => [
                'secure' => true,
            ],
        ]);
    }

    /**
     * Upload một ảnh lên Cloudinary.
     *
     * @param array $file File lấy từ $_FILES
     * @param string $folder Thư mục lưu trên Cloudinary
     */
    public function uploadImage(
        array $file,
        string $folder = 'products'
    ): array {
        $this->validateImage($file);

        try {
            $result = $this->cloudinary
                ->uploadApi()
                ->upload(
                    $file['tmp_name'],
                    [
                        'folder' => $folder,
                        'resource_type' => 'image',
                        'use_filename' => true,
                        'unique_filename' => true,
                        'overwrite' => false,
                    ]
                );

            return [
                'publicId' => $result['public_id'],
                'url' => $result['secure_url'],
                'format' => $result['format'],
                'width' => $result['width'],
                'height' => $result['height'],
                'bytes' => $result['bytes'],
            ];
        } catch (Throwable $e) {
            throw new RuntimeException(
                'Không thể upload ảnh lên Cloudinary: ' . $e->getMessage()
            );
        }
    }

    /**
     * Xóa ảnh khỏi Cloudinary bằng public_id.
     */
    public function deleteImage(string $publicId): bool
    {
        if (trim($publicId) === '') {
            throw new RuntimeException('Public ID không hợp lệ.');
        }

        try {
            $result = $this->cloudinary
                ->uploadApi()
                ->destroy($publicId, [
                    'resource_type' => 'image',
                    'invalidate' => true,
                ]);

            return ($result['result'] ?? '') === 'ok';
        } catch (Throwable $e) {
            throw new RuntimeException(
                'Không thể xóa ảnh trên Cloudinary: ' . $e->getMessage()
            );
        }
    }

    /**
     * Kiểm tra file ảnh trước khi upload.
     */
    private function validateImage(array $file): void
    {
        if (
            !isset($file['error'], $file['tmp_name'], $file['size']) ||
            is_array($file['error'])
        ) {
            throw new RuntimeException('File upload không hợp lệ.', 422);
        }

        if ($file['error'] !== UPLOAD_ERR_OK) {
            throw new RuntimeException(
                $this->getUploadErrorMessage($file['error']),
                422
            );
        }

        if (
            !is_uploaded_file($file['tmp_name']) ||
            !is_file($file['tmp_name'])
        ) {
            throw new RuntimeException('File upload không hợp lệ.', 422);
        }

        if ($file['size'] <= 0 || $file['size'] > self::MAX_FILE_SIZE) {
            throw new RuntimeException(
                'Dung lượng ảnh tối đa là 5MB.',
                422
            );
        }

        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mimeType = $finfo->file($file['tmp_name']);

        if (!in_array($mimeType, self::ALLOWED_MIME_TYPES, true)) {
            throw new RuntimeException(
                'Chỉ chấp nhận ảnh JPG, PNG, WEBP hoặc GIF.',
                422
            );
        }

        if (@getimagesize($file['tmp_name']) === false) {
            throw new RuntimeException(
                'File tải lên không phải ảnh hợp lệ.',
                422
            );
        }
    }

    private function getUploadErrorMessage(int $error): string
    {
        return match ($error) {
            UPLOAD_ERR_INI_SIZE,
            UPLOAD_ERR_FORM_SIZE => 'Ảnh vượt quá dung lượng cho phép.',
            UPLOAD_ERR_PARTIAL => 'Ảnh chỉ được tải lên một phần.',
            UPLOAD_ERR_NO_FILE => 'Vui lòng chọn ảnh.',
            UPLOAD_ERR_NO_TMP_DIR => 'Máy chủ thiếu thư mục tạm.',
            UPLOAD_ERR_CANT_WRITE => 'Máy chủ không thể ghi file.',
            UPLOAD_ERR_EXTENSION => 'Upload bị chặn bởi PHP extension.',
            default => 'Có lỗi xảy ra khi tải ảnh lên.',
        };
    }
}