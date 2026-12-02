<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Routing\Route;

use App\Controllers\Concerns\JsonApi;
use App\Entities\NewsCategory;
use App\Enums\CategoryStatus;
use App\Repositories\NewsCategoryRepository;
use App\Repositories\RoleRepository;
use App\Services\AuthService;
use PDOException;
use OpenApi\Attributes as OA;
use RuntimeException;

class NewsCategoryController
{
    use JsonApi;

    private const MAX_NAME_LENGTH = 150;
    private const MAX_SLUG_LENGTH = 180;

    public function __construct(
        private NewsCategoryRepository $categories,
        private AuthService $auth,
        private RoleRepository $roles
    ) {
    }

    #[OA\Get(
        path: '/api/news-categories',
        tags: ['News Categories'],
        summary: 'Danh mục tin tức đang hiển thị',
        responses: [
            new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
            new OA\Property(property: 'success', type: 'boolean', example: true),
            new OA\Property(property: 'data', type: 'object', properties: [
                new OA\Property(property: 'items', type: 'array', items: new OA\Items(ref: '#/components/schemas/NewsCategory')),
            ]),
        ])),
        ]
    )]
    #[Route('GET', '/api/news-categories')]
    public function index(bool $admin = false): never
    {
        try {
            if ($admin) {
                $this->requireAdmin();
            }
            $items = $admin ? $this->categories->findAll() : $this->categories->findActive();
            $this->respond(200, true, 'OK', ['items' => array_map([$this, 'serialize'], $items)]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Post(
        path: '/api/admin/news-categories',
        tags: ['News Categories'],
        summary: 'Tạo danh mục tin tức',
        security: [['sessionCookie' => []]],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/NewsCategoryInput')),
        responses: [
            new OA\Response(response: 201, description: 'Đã tạo', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
            new OA\Response(response: 409, description: 'Slug đã được sử dụng'),
            new OA\Response(response: 422, description: 'Dữ liệu không hợp lệ'),
        ]
    )]
    #[Route('POST', '/api/admin/news-categories')]
    public function save(?int $id = null): never
    {
        try {
            $this->requireAdmin();
            $data = $this->readJson();
            $category = $id ? $this->categories->findById($id) : null;
            if ($id && !$category) {
                throw new RuntimeException('Danh mục không tồn tại.', 404);
            }
            $name = trim((string) ($data['name'] ?? ''));
            $slug = trim((string) ($data['slug'] ?? ''));
            $status = CategoryStatus::tryFrom((string) ($data['status'] ?? 'active'));
            if (!$name || mb_strlen($name) > self::MAX_NAME_LENGTH || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug) || strlen($slug) > self::MAX_SLUG_LENGTH || !$status) {
                throw new RuntimeException('Tên, slug hoặc trạng thái không hợp lệ.', 422);
            }
            $other = $this->categories->findBySlug($slug);
            if ($other && $other->id !== $id) {
                throw new RuntimeException('Slug đã được sử dụng.', 409);
            }
            $category ??= new NewsCategory($name, $slug);
            $category->name = $name;
            $category->slug = $slug;
            $category->description = trim((string) ($data['description'] ?? '')) ?: null;
            $category->sortOrder = (int) ($data['sortOrder'] ?? 0);
            $category->status = $status;
            if ($id !== null) {
                $this->categories->update($category);
                $statusCode = 200;
            } else {
                $id = $this->categories->create($category);
                $statusCode = 201;
            }
            $this->respond($statusCode, true, 'Đã lưu danh mục.', ['id' => $id]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        } catch (PDOException $e) {
            $this->handleException(new RuntimeException('Không thể lưu danh mục.', 409, $e));
        }
    }

    #[OA\Delete(
        path: '/api/admin/news-categories/{id}',
        tags: ['News Categories'],
        summary: 'Xóa danh mục tin tức',
        description: 'Bài viết thuộc danh mục sẽ không còn danh mục (category_id = NULL).',
        security: [['sessionCookie' => []]],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Đã cập nhật', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
            new OA\Response(response: 404, description: 'Danh mục không tồn tại'),
        ]
    )]
    #[Route('DELETE', '/api/admin/news-categories/{id}')]
    public function destroy(int $id): never
    {
        try {
            $this->requireAdmin();
            if (!$this->categories->findById($id)) {
                throw new RuntimeException('Danh mục không tồn tại.', 404);
            }
            $this->categories->delete($id);
            $this->respond(200, true, 'Đã xóa danh mục.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    private function serialize(NewsCategory $item): array
    {
        return [
            'id' => $item->id,
            'name' => $item->name,
            'slug' => $item->slug,
            'description' => $item->description,
            'sortOrder' => $item->sortOrder,
            'status' => $item->status->value,
        ];
    }

    /**
     * Retrieve every news category for administration.
     *
     * @return never
     */
    #[OA\Get(
        path: '/api/admin/news-categories',
        tags: ['News Categories'],
        summary: 'Tất cả danh mục tin tức (admin)',
        security: [['sessionCookie' => []]],
        responses: [
            new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
            new OA\Property(property: 'success', type: 'boolean', example: true),
            new OA\Property(property: 'data', type: 'object', properties: [
                new OA\Property(property: 'items', type: 'array', items: new OA\Items(ref: '#/components/schemas/NewsCategory')),
            ]),
        ])),
            new OA\Response(response: 401, description: 'Chưa đăng nhập'),
        new OA\Response(response: 403, description: 'Không có quyền'),
        ]
    )]
    #[Route('GET', '/api/admin/news-categories')]
    public function adminIndex(): never
    {
        $this->index(true);
    }

    /**
     * Update a news category by ID.
     *
     * @param int $id The news category ID.
     * @return never
     */
    #[OA\Put(
        path: '/api/admin/news-categories/{id}',
        tags: ['News Categories'],
        summary: 'Cập nhật danh mục tin tức',
        security: [['sessionCookie' => []]],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/NewsCategoryInput')),
        responses: [
            new OA\Response(response: 200, description: 'Đã cập nhật', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
            new OA\Response(response: 404, description: 'Danh mục không tồn tại'),
            new OA\Response(response: 409, description: 'Slug đã được sử dụng'),
        ]
    )]
    #[Route('PUT', '/api/admin/news-categories/{id}')]
    public function adminUpdate(int $id): never
    {
        $this->save($id);
    }

}
