<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Routing\Route;

use App\Controllers\Concerns\JsonApi;
use App\Entities\PageContent;
use App\Repositories\RoleRepository;
use App\Services\AuthService;
use App\Services\PageContentService;
use OpenApi\Attributes as OA;
use RuntimeException;

class PageContentController
{
    use JsonApi;

    public function __construct(
        private PageContentService $pages,
        private AuthService $auth,
        private RoleRepository $roles
    ) {
    }

    #[OA\Get(
        path: '/api/pages',
        tags: ['Home'],
        summary: 'Nội dung công khai của trang chủ / liên hệ',
        description: 'Lấy nhiều khu vực nội dung đã xuất bản một lúc. Khu vực chưa có hoặc chưa xuất bản sẽ bị bỏ qua.',
        parameters: [
            new OA\Parameter(
                name: 'keys',
                in: 'query',
                description: 'Danh sách page key, phân cách bằng dấu phẩy',
                schema: new OA\Schema(type: 'string', default: 'home_banner,home_intro,contact_info'),
                example: 'home_banner,home_intro,contact_info'
            ),
        ],
        responses: [
            new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
                new OA\Property(property: 'success', type: 'boolean', example: true),
                new OA\Property(property: 'data', type: 'object', properties: [
                    new OA\Property(
                        property: 'pages',
                        type: 'object',
                        description: 'Map pageKey → PageContent',
                        additionalProperties: new OA\AdditionalProperties(ref: '#/components/schemas/PageContent')
                    ),
                ]),
            ])),
        ]
    )]
    #[Route('GET', '/api/pages')]
    public function index(): never
    {
        $keys = explode(',', (string) ($_GET['keys'] ?? 'home_banner,home_intro,contact_info'));
        $items = $this->pages->getPublicMany($keys);
        $result = [];
        foreach ($items as $key => $page) {
            $result[$key] = $this->serialize($page);
        }
        $this->respond(200, true, 'OK', ['pages' => $result]);
    }

    #[OA\Get(
        path: '/api/admin/pages',
        tags: ['Home'],
        summary: 'Tất cả khu vực nội dung (admin)',
        description: 'Trả về mọi page key được phép, kể cả khu vực chưa tạo (giá trị null).',
        security: [['sessionCookie' => []]],
        responses: [
            new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
                new OA\Property(property: 'success', type: 'boolean', example: true),
                new OA\Property(property: 'data', type: 'object', properties: [
                    new OA\Property(
                        property: 'pages',
                        type: 'object',
                        additionalProperties: new OA\AdditionalProperties(ref: '#/components/schemas/PageContent', nullable: true)
                    ),
                ]),
            ])),
            new OA\Response(response: 401, description: 'Chưa đăng nhập'),
            new OA\Response(response: 403, description: 'Không có quyền'),
        ]
    )]
    #[Route('GET', '/api/admin/pages')]
    public function adminIndex(): never
    {
        try {
            $this->requireAdmin();
            $items = [];
            foreach ($this->pages->listForAdmin() as $item) {
                $items[$item['pageKey']] = $item['page'] ? $this->serialize($item['page']) : null;
            }
            $this->respond(200, true, 'OK', ['pages' => $items]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Put(
        path: '/api/admin/pages/{key}',
        tags: ['Home'],
        summary: 'Tạo hoặc cập nhật một khu vực nội dung',
        description: 'Với contact_info và site_info, trường content là chuỗi JSON (VD: {"address":"...","phone":"...","email":"...","hours":"..."}).',
        security: [['sessionCookie' => []]],
        parameters: [
            new OA\Parameter(
                name: 'key',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'string', enum: ['home_banner', 'home_intro', 'home_banner_en', 'home_intro_en', 'home_cta', 'contact_info', 'site_info', 'about'])
            ),
        ],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/PageContentInput')),
        responses: [
            new OA\Response(response: 200, description: 'Đã lưu', content: new OA\JsonContent(properties: [
                new OA\Property(property: 'success', type: 'boolean', example: true),
                new OA\Property(property: 'message', type: 'string', example: 'Đã lưu nội dung.'),
                new OA\Property(property: 'data', type: 'object', properties: [
                    new OA\Property(property: 'page', ref: '#/components/schemas/PageContent'),
                ]),
            ])),
            new OA\Response(response: 404, description: 'Khu vực không tồn tại'),
            new OA\Response(response: 422, description: 'Dữ liệu không hợp lệ', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    #[Route('PUT', '/api/admin/pages/{key}', where: ['key' => '[a-z_]+'])]
    public function save(string $key): never
    {
        try {
            $admin = $this->requireAdmin();
            $page = $this->pages->save($key, $this->readJson(), (int) $admin['id']);
            $this->respond(200, true, 'Đã lưu nội dung.', ['page' => $this->serialize($page)]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    private function serialize(PageContent $page): array
    {
        return [
            'pageKey' => $page->pageKey,
            'title' => $page->title,
            'content' => $page->content,
            'imagePath' => $page->imagePath,
            'metaTitle' => $page->metaTitle,
            'metaDescription' => $page->metaDescription,
            'status' => $page->status->value,
        ];
    }
}
