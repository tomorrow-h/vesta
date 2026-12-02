<?php

namespace App\Controllers;

use App\Routing\Route;

use App\Repositories\RoleRepository;
use App\Services\AuthService;
use App\Services\CategoryService;
use JsonException;
use RuntimeException;
use OpenApi\Attributes as OA;

class CategoryController
{
    public function __construct(
        private CategoryService $categories,
        private AuthService $auth,
        private RoleRepository $roles
    ) {
    }

    // GET /api/categories
    #[OA\Get(
        path: "/api/categories",
        tags: ["Categories"],
        summary: "Lấy danh sách danh mục công khai",
        description: "Chỉ trả về danh mục active, hỗ trợ tìm kiếm, lọc và phân trang.",
        parameters: [
            new OA\Parameter(
                name: "page",
                in: "query",
                required: false,
                description: "Trang hiện tại",
                schema: new OA\Schema(type: "integer", default: 1, minimum: 1)
            ),
            new OA\Parameter(
                name: "limit",
                in: "query",
                required: false,
                description: "Số danh mục mỗi trang (tối đa 100)",
                schema: new OA\Schema(type: "integer", default: 10, minimum: 1, maximum: 100)
            ),
            new OA\Parameter(
                name: "search",
                in: "query",
                required: false,
                description: "Tìm theo tên hoặc slug",
                schema: new OA\Schema(type: "string")
            ),
            new OA\Parameter(
                name: "parent_id",
                in: "query",
                required: false,
                description: "Lọc theo ID danh mục cha",
                schema: new OA\Schema(type: "integer", minimum: 1)
            ),
            new OA\Parameter(
                name: "sort_by",
                in: "query",
                required: false,
                description: "Trường sắp xếp",
                schema: new OA\Schema(
                    type: "string",
                    enum: ["id", "name", "sort_order", "created_at", "updated_at"],
                    default: "sort_order"
                )
            ),
            new OA\Parameter(
                name: "sort_order",
                in: "query",
                required: false,
                description: "Thứ tự sắp xếp",
                schema: new OA\Schema(
                    type: "string",
                    enum: ["asc", "desc"],
                    default: "asc"
                )
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy danh sách danh mục thành công"
            ),
            new OA\Response(
                response: 422,
                description: "Tham số truy vấn không hợp lệ"
            ),
            new OA\Response(
                response: 500,
                description: "Lỗi máy chủ"
            )
        ]
    )]
    #[Route('GET', '/api/categories')]
    public function index(): never
    {
        try {
            $result = $this->categories->getPublicCategoriesPaginated($_GET);

            $items = array_map(
                fn($category) => $this->serializeCategory($category),
                $result['items']
            );

            $this->respond(
                200,
                true,
                'Lấy danh sách danh mục thành công.',
                [
                    'categories' => $items,
                    'pagination' => $result['pagination'],
                ]
            );
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // GET /api/categories/{id}
    #[OA\Get(
        path: "/api/categories/{id}",
        tags: ["Categories"],
        summary: "Lấy chi tiết danh mục",
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                description: "ID danh mục",
                schema: new OA\Schema(type: "integer", minimum: 1),
                example: 1
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy thông tin danh mục thành công"
            ),
            new OA\Response(
                response: 404,
                description: "Không tìm thấy danh mục"
            ),
            new OA\Response(
                response: 500,
                description: "Lỗi máy chủ"
            )
        ]
    )]
    #[Route('GET', '/api/categories/{id}')]
    public function show(int $id): never
    {
        try {
            $category = $this->categories->getDetail($id);

            $this->respond(200, true, 'Lấy thông tin danh mục thành công.', [
                'category' => $this->serializeCategory($category),
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // GET /api/admin/categories
    #[OA\Get(
        path: "/api/admin/categories",
        tags: ["Categories"],
        summary: "Lấy danh sách danh mục dành cho quản trị",
        description: "Hỗ trợ tìm kiếm, lọc trạng thái, lọc danh mục cha, sắp xếp và phân trang.",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "page",
                in: "query",
                schema: new OA\Schema(type: "integer", default: 1, minimum: 1)
            ),
            new OA\Parameter(
                name: "limit",
                in: "query",
                schema: new OA\Schema(type: "integer", default: 10, minimum: 1, maximum: 100)
            ),
            new OA\Parameter(
                name: "search",
                in: "query",
                description: "Tìm kiếm theo tên hoặc slug",
                schema: new OA\Schema(type: "string")
            ),
            new OA\Parameter(
                name: "status",
                in: "query",
                description: "Lọc theo trạng thái",
                schema: new OA\Schema(
                    type: "string",
                    enum: ["active", "inactive"]
                )
            ),
            new OA\Parameter(
                name: "parent_id",
                in: "query",
                description: "Lọc theo ID danh mục cha",
                schema: new OA\Schema(type: "integer", minimum: 1)
            ),
            new OA\Parameter(
                name: "sort_by",
                in: "query",
                schema: new OA\Schema(
                    type: "string",
                    enum: ["id", "name", "sort_order", "created_at", "updated_at"],
                    default: "sort_order"
                )
            ),
            new OA\Parameter(
                name: "sort_order",
                in: "query",
                schema: new OA\Schema(
                    type: "string",
                    enum: ["asc", "desc"],
                    default: "asc"
                )
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy danh sách danh mục thành công"
            ),
            new OA\Response(
                response: 401,
                description: "Chưa đăng nhập"
            ),
            new OA\Response(
                response: 403,
                description: "Không có quyền quản trị"
            ),
            new OA\Response(
                response: 422,
                description: "Tham số không hợp lệ"
            ),
            new OA\Response(
                response: 500,
                description: "Lỗi máy chủ"
            )
        ]
    )]
    #[Route('GET', '/api/admin/categories')]
    public function adminIndex(): never
    {
        try {
            $result = $this->categories->getAdminCategoriesPaginated($_GET);

            $items = array_map(
                fn($category) => $this->serializeCategory($category),
                $result['items']
            );

            $this->respond(
                200,
                true,
                'Lấy danh sách danh mục thành công.',
                [
                    'categories' => $items,
                    'pagination' => $result['pagination'],
                ]
            );
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // POST /api/admin/categories
    #[OA\Post(
        path: "/api/admin/categories",
        tags: ["Categories"],
        summary: "Thêm danh mục mới",
        description: "Tạo danh mục mới. Yêu cầu quyền Admin.",
        security: [["bearerAuth" => []]],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: "object",
                required: ["name"],
                properties: [
                    new OA\Property(
                        property: "name",
                        type: "string",
                        example: "Nội thất phòng khách"
                    ),
                    new OA\Property(
                        property: "slug",
                        type: "string",
                        example: "noi-that-phong-khach"
                    ),
                    new OA\Property(
                        property: "parent_id",
                        type: "integer",
                        nullable: true,
                        example: 1
                    ),
                    new OA\Property(
                        property: "description",
                        type: "string",
                        nullable: true,
                        example: "Danh mục nội thất phòng khách"
                    ),
                    new OA\Property(
                        property: "sort_order",
                        type: "integer",
                        example: 1
                    ),
                    new OA\Property(
                        property: "status",
                        type: "string",
                        enum: ["active", "inactive"],
                        example: "active"
                    )
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: "Thêm danh mục thành công"
            ),
            new OA\Response(
                response: 400,
                description: "JSON không hợp lệ"
            ),
            new OA\Response(
                response: 401,
                description: "Chưa đăng nhập"
            ),
            new OA\Response(
                response: 403,
                description: "Không có quyền quản trị"
            ),
            new OA\Response(
                response: 409,
                description: "Slug danh mục đã tồn tại"
            ),
            new OA\Response(
                response: 422,
                description: "Dữ liệu không hợp lệ"
            )
        ]
    )]
    #[Route('POST', '/api/admin/categories')]
    public function store(): never
    {
        try {
            $this->requireAdmin();

            $id = $this->categories->create($this->readJson());

            $this->respond(201, true, 'Thêm danh mục thành công.', [
                'id' => $id,
                'category' => $this->serializeCategory(
                    $this->categories->getDetail($id)
                ),
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // PUT /api/admin/categories/{id}
    #[OA\Put(
        path: "/api/admin/categories/{id}",
        tags: ["Categories"],
        summary: "Cập nhật danh mục",
        description: "Cập nhật một hoặc nhiều trường của danh mục. Những trường không gửi sẽ được giữ nguyên.",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                description: "ID danh mục cần cập nhật",
                schema: new OA\Schema(type: "integer", minimum: 1),
                example: 1
            )
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: "object",
                properties: [
                    new OA\Property(
                        property: "name",
                        type: "string",
                        example: "Nội thất phòng ngủ"
                    ),
                    new OA\Property(
                        property: "slug",
                        type: "string",
                        example: "noi-that-phong-ngu"
                    ),
                    new OA\Property(
                        property: "parent_id",
                        type: "integer",
                        nullable: true,
                        example: 2
                    ),
                    new OA\Property(
                        property: "description",
                        type: "string",
                        nullable: true,
                        example: "Danh mục nội thất phòng ngủ"
                    ),
                    new OA\Property(
                        property: "sort_order",
                        type: "integer",
                        example: 2
                    ),
                    new OA\Property(
                        property: "status",
                        type: "string",
                        enum: ["active", "inactive"],
                        example: "active"
                    )
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: "Cập nhật danh mục thành công"
            ),
            new OA\Response(
                response: 400,
                description: "JSON không hợp lệ"
            ),
            new OA\Response(
                response: 401,
                description: "Chưa đăng nhập"
            ),
            new OA\Response(
                response: 403,
                description: "Không có quyền quản trị"
            ),
            new OA\Response(
                response: 404,
                description: "Không tìm thấy danh mục"
            ),
            new OA\Response(
                response: 409,
                description: "Slug danh mục đã tồn tại"
            ),
            new OA\Response(
                response: 422,
                description: "Dữ liệu không hợp lệ"
            )
        ]
    )]
    #[Route('PUT', '/api/admin/categories/{id}')]
    public function update(int $id): never
    {
        try {
            $this->requireAdmin();

            $this->categories->update($id, $this->readJson());

            $this->respond(200, true, 'Cập nhật danh mục thành công.', [
                'category' => $this->serializeCategory(
                    $this->categories->getDetail($id)
                ),
            ]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // DELETE /api/admin/categories/{id}
    #[OA\Delete(
        path: "/api/admin/categories/{id}",
        tags: ["Categories"],
        summary: "Xóa danh mục",
        description: "Xóa danh mục theo ID. Yêu cầu quyền Admin.",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                description: "ID danh mục cần xóa",
                schema: new OA\Schema(type: "integer", minimum: 1),
                example: 1
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Xóa danh mục thành công"
            ),
            new OA\Response(
                response: 401,
                description: "Chưa đăng nhập"
            ),
            new OA\Response(
                response: 403,
                description: "Không có quyền quản trị"
            ),
            new OA\Response(
                response: 404,
                description: "Không tìm thấy danh mục"
            ),
            new OA\Response(
                response: 409,
                description: "Không thể xóa danh mục do có dữ liệu liên quan"
            )
        ]
    )]
    #[Route('DELETE', '/api/admin/categories/{id}')]
    public function destroy(int $id): never
    {
        try {
            $this->requireAdmin();

            $this->categories->delete($id);

            $this->respond(200, true, 'Xóa danh mục thành công.');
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
            throw new RuntimeException(
                'Bạn không có quyền thực hiện chức năng này.',
                403
            );
        }

        return $user;
    }

    private function serializeCategory(object $category): array
    {
        return [
            'id' => $category->id,
            'parentId' => $category->parentId,
            'name' => $category->name,
            'slug' => $category->slug,
            'description' => $category->description,
            'sortOrder' => $category->sortOrder,
            'status' => $category->status->value,
            'createdAt' => $category->createdAt,
            'updatedAt' => $category->updatedAt,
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
        } catch (JsonException) {
            $this->respond(400, false, 'JSON không hợp lệ.');
        }

        if (!is_array($data)) {
            $this->respond(400, false, 'Request body phải là JSON object.');
        }

        return $data;
    }

    private function handleException(RuntimeException $e): never
    {
        $status = in_array(
            $e->getCode(),
            [400, 401, 403, 404, 409, 422],
            true
        ) ? $e->getCode() : 500;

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