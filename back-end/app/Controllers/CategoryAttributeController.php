<?php

namespace App\Controllers;

use App\Routing\Route;

use App\Repositories\RoleRepository;
use App\Services\AuthService;
use App\Services\CategoryAttributeService;
use OpenApi\Attributes as OA;
use RuntimeException;

class CategoryAttributeController
{
    public function __construct(
        private CategoryAttributeService $attributes,
        private AuthService $auth,
        private RoleRepository $roles
    ) {
    }

    // GET /api/categories/{categoryId}/attributes
    #[OA\Get(
        path: "/api/categories/{categoryId}/attributes",
        tags: ["Category Attributes"],
        summary: "Lấy cấu hình thông số của danh mục",
        parameters: [
            new OA\Parameter(
                name: "categoryId",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1)
            )
        ],
        responses: [
            new OA\Response(response: 200, description: "Lấy thông số danh mục thành công"),
            new OA\Response(response: 404, description: "Không tìm thấy danh mục"),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('GET', '/api/categories/{categoryId}/attributes')]
    public function publicIndex(int $categoryId): never
    {
        try {
            $items = $this->attributes->getByCategory($categoryId, true);
            $this->respond(200, true, 'Lấy thông số danh mục thành công.', [
                'attributes' => array_map(
                    fn($item) => $this->serializeAttribute($item),
                    $items
                ),
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // GET /api/admin/categories/{categoryId}/attributes
    #[OA\Get(
        path: "/api/admin/categories/{categoryId}/attributes",
        tags: ["Category Attributes"],
        summary: "Lấy danh sách thông số của danh mục (Admin)",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "categoryId",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1)
            )
        ],
        responses: [
            new OA\Response(response: 200, description: "Thành công"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy danh mục")
        ]
    )]
    #[Route('GET', '/api/admin/categories/{categoryId}/attributes')]
    public function adminIndex(int $categoryId): never
    {
        try {
            $this->requireAdmin();
            $items = $this->attributes->getByCategory($categoryId);
            $this->respond(200, true, 'Lấy danh sách thông số thành công.', [
                'attributes' => array_map(
                    fn($item) => $this->serializeAttribute($item),
                    $items
                ),
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // POST /api/admin/categories/{categoryId}/attributes
    #[OA\Post(
        path: "/api/admin/categories/{categoryId}/attributes",
        tags: ["Category Attributes"],
        summary: "Thêm thông số cho danh mục",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "categoryId",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1)
            )
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: "object",
                required: ["name", "code"],
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Chiều rộng"),
                    new OA\Property(property: "code", type: "string", example: "width"),
                    new OA\Property(
                        property: "data_type",
                        type: "string",
                        enum: ["text", "number", "select", "boolean"],
                        example: "number"
                    ),
                    new OA\Property(property: "unit", type: "string", nullable: true, example: "cm"),
                    new OA\Property(
                        property: "options",
                        type: "array",
                        items: new OA\Items(type: "string"),
                        example: ["Vải bố", "Da thật"]
                    ),
                    new OA\Property(property: "is_required", type: "boolean", example: true),
                    new OA\Property(property: "sort_order", type: "integer", example: 1)
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Tạo thông số thành công"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy danh mục"),
            new OA\Response(response: 409, description: "Mã thông số đã tồn tại"),
            new OA\Response(response: 422, description: "Dữ liệu không hợp lệ")
        ]
    )]
    #[Route('POST', '/api/admin/categories/{categoryId}/attributes')]
    public function store(int $categoryId): never
    {
        try {
            $this->requireAdmin();
            $id = $this->attributes->create($categoryId, $this->readJson());
            $this->respond(201, true, 'Thêm thông số thành công.', [
                'attribute' => $this->serializeAttribute(
                    $this->attributes->getDetail($id)
                ),
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // GET /api/admin/category-attributes/{id}
    #[OA\Get(
        path: "/api/admin/category-attributes/{id}",
        tags: ["Category Attributes"],
        summary: "Lấy chi tiết thông số",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer", minimum: 1))
        ],
        responses: [
            new OA\Response(response: 200, description: "Thành công"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy thông số")
        ]
    )]
    #[Route('GET', '/api/admin/category-attributes/{id}')]
    public function show(int $id): never
    {
        try {
            $this->requireAdmin();
            $this->respond(200, true, 'Lấy thông tin thông số thành công.', [
                'attribute' => $this->serializeAttribute($this->attributes->getDetail($id)),
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // PUT /api/admin/category-attributes/{id}
    #[OA\Put(
        path: "/api/admin/category-attributes/{id}",
        tags: ["Category Attributes"],
        summary: "Cập nhật thông số",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer", minimum: 1))
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: "object",
                properties: [
                    new OA\Property(property: "name", type: "string"),
                    new OA\Property(property: "code", type: "string"),
                    new OA\Property(property: "data_type", type: "string", enum: ["text", "number", "select", "boolean"]),
                    new OA\Property(property: "unit", type: "string", nullable: true),
                    new OA\Property(property: "options", type: "array", items: new OA\Items(type: "string")),
                    new OA\Property(property: "is_required", type: "boolean"),
                    new OA\Property(property: "sort_order", type: "integer")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Cập nhật thông số thành công"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy thông số"),
            new OA\Response(response: 409, description: "Mã thông số bị trùng hoặc không thể đổi kiểu"),
            new OA\Response(response: 422, description: "Dữ liệu không hợp lệ")
        ]
    )]
    #[Route('PUT', '/api/admin/category-attributes/{id}')]
    public function update(int $id): never
    {
        try {
            $this->requireAdmin();
            $this->attributes->update($id, $this->readJson());
            $this->respond(200, true, 'Cập nhật thông số thành công.', [
                'attribute' => $this->serializeAttribute($this->attributes->getDetail($id)),
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // DELETE /api/admin/category-attributes/{id}
    #[OA\Delete(
        path: "/api/admin/category-attributes/{id}",
        tags: ["Category Attributes"],
        summary: "Xóa thông số",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "id", in: "path", required: true, schema: new OA\Schema(type: "integer", minimum: 1))
        ],
        responses: [
            new OA\Response(response: 200, description: "Xóa thông số thành công"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy thông số")
        ]
    )]
    #[Route('DELETE', '/api/admin/category-attributes/{id}')]
    public function destroy(int $id): never
    {
        try {
            $this->requireAdmin();
            $this->attributes->delete($id);
            $this->respond(200, true, 'Xóa thông số thành công.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    private function requireAdmin(): array
    {
        $user = $this->auth->currentUser();
        if (!$user) {
            throw new RuntimeException('Bạn chưa đăng nhập.', 401);
        }

        $adminRoleId = $this->roles->findIdByName('ADMIN');
        if ($adminRoleId === null || (int) $user['roleId'] !== $adminRoleId) {
            throw new RuntimeException('Bạn không có quyền thực hiện chức năng này.', 403);
        }

        return $user;
    }

    private function serializeAttribute(object $item): array
    {
        return [
            'id' => $item->id,
            'categoryId' => $item->categoryId,
            'name' => $item->name,
            'code' => $item->code,
            'dataType' => $item->dataType,
            'unit' => $item->unit,
            'options' => $item->options,
            'isRequired' => $item->isRequired,
            'sortOrder' => $item->sortOrder,
            'createdAt' => $item->createdAt,
            'updatedAt' => $item->updatedAt,
        ];
    }

    private function readJson(): array
    {
        try {
            $data = json_decode(
                file_get_contents('php://input'),
                true,
                512,
                JSON_THROW_ON_ERROR
            );
        } catch (\JsonException) {
            $this->respond(400, false, 'JSON không hợp lệ.');
        }

        if (!is_array($data)) {
            $this->respond(400, false, 'Request body phải là JSON object.');
        }

        return $data;
    }

    private function handleException(RuntimeException $e): never
    {
        $status = in_array($e->getCode(), [400, 401, 403, 404, 409, 422], true)
            ? $e->getCode()
            : 500;

        $this->respond(
            $status,
            false,
            $status === 500 ? 'Đã xảy ra lỗi máy chủ.' : $e->getMessage()
        );
    }

    private function respond(
        int $status,
        bool $success,
        string $message,
        array $data = []
    ): never {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');

        echo json_encode([
            'success' => $success,
            'message' => $message,
            'data' => (object) $data,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        exit;
    }
}