<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Routing\Route;

use App\Controllers\Concerns\JsonApi;
use App\Entities\News;
use App\Enums\NewsStatus;
use App\Repositories\NewsRepository;
use App\Repositories\NewsCategoryRepository;
use App\Repositories\RoleRepository;
use App\Services\AuthService;
use PDOException;
use OpenApi\Attributes as OA;
use RuntimeException;

class NewsController
{
    use JsonApi;

    private const MAX_TITLE_LENGTH = 250;
    private const MAX_SLUG_LENGTH = 280;
    private const MAX_SUMMARY_LENGTH = 1000;
    private const MAX_META_TITLE_LENGTH = 255;
    private const MAX_META_DESCRIPTION_LENGTH = 500;
    private const MAX_IMAGE_URL_LENGTH = 500;

    public function __construct(
        private NewsRepository $news,
        private NewsCategoryRepository $categories,
        private AuthService $auth,
        private RoleRepository $roles
    ) {
    }

    #[OA\Get(
        path: '/api/news',
        tags: ['News'],
        summary: 'Danh sách bài viết đã xuất bản',
        description: 'Chỉ trả về bài viết published có publishedAt không ở tương lai, mới nhất trước.',
        parameters: [
            new OA\Parameter(name: 'page', in: 'query', schema: new OA\Schema(type: 'integer', minimum: 1)),
            new OA\Parameter(name: 'limit', in: 'query', schema: new OA\Schema(type: 'integer', minimum: 1, maximum: 50)),
            new OA\Parameter(name: 'search', in: 'query', schema: new OA\Schema(type: 'string')),
            new OA\Parameter(name: 'category_id', in: 'query', schema: new OA\Schema(type: 'integer', minimum: 1)),
        ],
        responses: [
            new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
            new OA\Property(property: 'success', type: 'boolean', example: true),
            new OA\Property(property: 'data', type: 'object', properties: [
                new OA\Property(property: 'items', type: 'array', items: new OA\Items(ref: '#/components/schemas/News')),
                new OA\Property(property: 'pagination', ref: '#/components/schemas/Pagination'),
            ]),
        ])),
        ]
    )]
    #[Route('GET', '/api/news')]
    public function index(bool $admin = false): never
    {
        try {
            if ($admin) {
                $this->requireAdmin();
            }
            if (!$admin && (isset($_GET['page']) || isset($_GET['limit']) || isset($_GET['search']) || isset($_GET['category_id']))) {
                $result = $this->news->paginatePublished(
                    max(1, (int) ($_GET['page'] ?? 1)),
                    min(50, max(1, (int) ($_GET['limit'] ?? 6))),
                    trim((string) ($_GET['search'] ?? '')),
                    max(0, (int) ($_GET['category_id'] ?? 0))
                );
                $result['items'] = array_map([$this, 'serialize'], $result['items']);
                $this->respond(200, true, 'OK', $result);
            }
            $items = $admin ? $this->news->findAll() : $this->news->findPublished();
            $this->respond(200, true, 'OK', ['items' => array_map([$this, 'serialize'], $items)]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Get(
        path: '/api/news/{slug}',
        tags: ['News'],
        summary: 'Chi tiết bài viết theo slug',
        parameters: [new OA\Parameter(name: 'slug', in: 'path', required: true, schema: new OA\Schema(type: 'string', pattern: '^[a-z0-9-]+$'), example: '5-cach-chon-sofa-cho-phong-khach-nho')],
        responses: [
            new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
            new OA\Property(property: 'success', type: 'boolean', example: true),
            new OA\Property(property: 'data', type: 'object', properties: [
                new OA\Property(property: 'item', ref: '#/components/schemas/News'),
            ]),
        ])),
            new OA\Response(response: 404, description: 'Không tìm thấy bài viết', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    #[Route('GET', '/api/news/{slug}', where: ['slug' => '[a-z0-9-]+'])]
    public function show(string $slug, bool $admin = false): never
    {
        try {
            if ($admin) {
                $this->requireAdmin();
            }
            $post = $admin ? $this->news->findById((int) $slug) : $this->news->findBySlug($slug);
            if (!$post || (!$admin && (!$post->publishedAt || $post->status !== NewsStatus::PUBLISHED || $post->publishedAt > date('Y-m-d H:i:s')))) {
                throw new RuntimeException('Không tìm thấy bài viết.', 404);
            }
            $this->respond(200, true, 'OK', ['item' => $this->serialize($post)]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Post(
        path: '/api/admin/news',
        tags: ['News'],
        summary: 'Tạo bài viết',
        security: [['sessionCookie' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/NewsInput')),
        responses: [
            new OA\Response(response: 201, description: 'Đã tạo', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
            new OA\Response(response: 409, description: 'Slug đã được sử dụng'),
            new OA\Response(response: 422, description: 'Dữ liệu không hợp lệ'),
            new OA\Response(response: 401, description: 'Chưa đăng nhập'),
        new OA\Response(response: 403, description: 'Không có quyền'),
        ]
    )]
    #[Route('POST', '/api/admin/news')]
    public function save(?int $id = null): never
    {
        try {
            $admin = $this->requireAdmin();
            $data = $this->readJson();
            $post = $id ? $this->news->findById($id) : null;
            if ($id && !$post) {
                throw new RuntimeException('Không tìm thấy bài viết.', 404);
            }

            $title = trim((string) ($data['title'] ?? ''));
            $slug = trim((string) ($data['slug'] ?? ''));
            $content = trim((string) ($data['content'] ?? ''));
            $status = NewsStatus::tryFrom((string) ($data['status'] ?? 'draft'));
            if (!$title || mb_strlen($title) > self::MAX_TITLE_LENGTH || !$content || !$status || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug) || strlen($slug) > self::MAX_SLUG_LENGTH) {
                throw new RuntimeException('Tiêu đề, slug, nội dung hoặc trạng thái không hợp lệ.', 422);
            }
            if (mb_strlen((string) ($data['summary'] ?? '')) > self::MAX_SUMMARY_LENGTH ||
                mb_strlen((string) ($data['metaTitle'] ?? '')) > self::MAX_META_TITLE_LENGTH ||
                mb_strlen((string) ($data['metaDescription'] ?? '')) > self::MAX_META_DESCRIPTION_LENGTH) {
                throw new RuntimeException('Mô tả hoặc nội dung SEO vượt giới hạn.', 422);
            }
            $image = trim((string) ($data['thumbnailImage'] ?? ''));
            if ($image !== '' && (strlen($image) > self::MAX_IMAGE_URL_LENGTH || !preg_match('#^(https?://|/)#', $image))) {
                throw new RuntimeException('URL ảnh không hợp lệ.', 422);
            }
            $other = $this->news->findBySlug($slug);
            if ($other && $other->id !== $id) {
                throw new RuntimeException('Slug đã được sử dụng.', 409);
            }
            $categoryId = !empty($data['categoryId']) ? (int) $data['categoryId'] : null;
            if ($categoryId && !$this->categories->findById($categoryId)) {
                throw new RuntimeException('Danh mục không tồn tại.', 422);
            }

            $post ??= new News((int) $admin['id'], $title, $slug, $content);
            $post->title = $title;
            $post->slug = $slug;
            $post->content = $content;
            $post->categoryId = $categoryId;
            $post->summary = trim((string) ($data['summary'] ?? '')) ?: null;
            $post->thumbnailImage = $image ?: null;
            $post->metaTitle = trim((string) ($data['metaTitle'] ?? '')) ?: null;
            $post->metaDescription = trim((string) ($data['metaDescription'] ?? '')) ?: null;
            $post->status = $status;
            $post->publishedAt = $status === NewsStatus::PUBLISHED
                ? ($post->publishedAt ?? date('Y-m-d H:i:s')) : null;
            if ($id !== null) {
                $this->news->update($post);
                $statusCode = 200;
            } else {
                $id = $this->news->create($post);
                $statusCode = 201;
            }
            $this->respond($statusCode, true, 'Đã lưu bài viết.', ['id' => $id]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        } catch (PDOException $e) {
            $this->handleException(new RuntimeException('Không thể lưu bài viết; kiểm tra slug và dữ liệu.', 409, $e));
        }
    }

    #[OA\Delete(
        path: '/api/admin/news/{id}',
        tags: ['News'],
        summary: 'Xóa bài viết (kèm bình luận)',
        security: [['sessionCookie' => []]],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Đã cập nhật', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
            new OA\Response(response: 404, description: 'Không tìm thấy bài viết'),
        ]
    )]
    #[Route('DELETE', '/api/admin/news/{id}')]
    public function destroy(int $id): never
    {
        try {
            $this->requireAdmin();
            if (!$this->news->findById($id)) {
                throw new RuntimeException('Không tìm thấy bài viết.', 404);
            }
            $this->news->delete($id);
            $this->respond(200, true, 'Đã xóa bài viết.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    public function serialize(News $post): array
    {
        return [
            'id' => $post->id,
            'title' => $post->title,
            'slug' => $post->slug,
            'categoryId' => $post->categoryId,
            'summary' => $post->summary,
            'content' => $post->content,
            'thumbnailImage' => $post->thumbnailImage,
            'metaTitle' => $post->metaTitle,
            'metaDescription' => $post->metaDescription,
            'status' => $post->status->value,
            'publishedAt' => $post->publishedAt,
            'createdAt' => $post->createdAt,
        ];
    }

    /**
     * Retrieve every news article for administration.
     *
     * @return never
     */
    #[OA\Get(
        path: '/api/admin/news',
        tags: ['News'],
        summary: 'Tất cả bài viết (admin)',
        description: 'Bao gồm bản nháp và bài lưu trữ.',
        security: [['sessionCookie' => []]],
        responses: [
            new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
            new OA\Property(property: 'success', type: 'boolean', example: true),
            new OA\Property(property: 'data', type: 'object', properties: [
                new OA\Property(property: 'items', type: 'array', items: new OA\Items(ref: '#/components/schemas/News')),
            ]),
        ])),
            new OA\Response(response: 401, description: 'Chưa đăng nhập'),
        new OA\Response(response: 403, description: 'Không có quyền'),
        ]
    )]
    #[Route('GET', '/api/admin/news')]
    public function adminIndex(): never
    {
        $this->index(true);
    }

    /**
     * Retrieve a news article for administration.
     *
     * @param int $id The news article ID.
     * @return never
     */
    #[OA\Get(
        path: '/api/admin/news/{id}',
        tags: ['News'],
        summary: 'Chi tiết bài viết theo ID (admin)',
        security: [['sessionCookie' => []]],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
            new OA\Property(property: 'success', type: 'boolean', example: true),
            new OA\Property(property: 'data', type: 'object', properties: [
                new OA\Property(property: 'item', ref: '#/components/schemas/News'),
            ]),
        ])),
            new OA\Response(response: 404, description: 'Không tìm thấy bài viết'),
        ]
    )]
    #[Route('GET', '/api/admin/news/{id}')]
    public function adminShow(int $id): never
    {
        $this->show((string) $id, true);
    }

    /**
     * Update a news article by ID.
     *
     * @param int $id The news article ID.
     * @return never
     */
    #[OA\Put(
        path: '/api/admin/news/{id}',
        tags: ['News'],
        summary: 'Cập nhật bài viết / SEO',
        security: [['sessionCookie' => []]],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/NewsInput')),
        responses: [
            new OA\Response(response: 200, description: 'Đã cập nhật', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
            new OA\Response(response: 404, description: 'Không tìm thấy bài viết'),
            new OA\Response(response: 409, description: 'Slug đã được sử dụng'),
            new OA\Response(response: 422, description: 'Dữ liệu không hợp lệ'),
        ]
    )]
    #[Route('PUT', '/api/admin/news/{id}')]
    public function adminUpdate(int $id): never
    {
        $this->save($id);
    }

}
