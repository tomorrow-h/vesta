<?php

namespace App\Controllers;

use App\Routing\Route;

use App\Repositories\RoleRepository;
use App\Services\AuthService;
use App\Services\ProductService;
use RuntimeException;
use OpenApi\Attributes as OA;

#[OA\Tag(
    name: "Products",
    description: "Quản lý và tra cứu sản phẩm"
)]
class ProductController
{
    public function __construct(
        private ProductService $products,
        private AuthService $auth,
        private RoleRepository $roles
    ) {
    }

    // GET /api/products
    #[OA\Get(
        path: "/api/products",
        tags: ["Products"],
        summary: "Lấy danh sách sản phẩm công khai",
        description: "Lấy danh sách sản phẩm đã xuất bản, hỗ trợ tìm kiếm, lọc theo danh mục, sắp xếp và phân trang.",
        parameters: [
            new OA\Parameter(
                name: "keyword",
                in: "query",
                description: "Từ khóa tìm kiếm sản phẩm",
                required: false,
                schema: new OA\Schema(type: "string")
            ),
            new OA\Parameter(
                name: "categoryId",
                in: "query",
                description: "ID danh mục sản phẩm",
                required: false,
                schema: new OA\Schema(type: "integer", minimum: 1)
            ),
            new OA\Parameter(
                name: "sortBy",
                in: "query",
                description: "Trường sắp xếp",
                required: false,
                schema: new OA\Schema(
                    type: "string",
                    default: "created_at",
                    example: "created_at"
                )
            ),
            new OA\Parameter(
                name: "sortOrder",
                in: "query",
                description: "Thứ tự sắp xếp",
                required: false,
                schema: new OA\Schema(
                    type: "string",
                    enum: ["asc", "desc"],
                    default: "desc"
                )
            ),
            new OA\Parameter(
                name: "page",
                in: "query",
                description: "Trang hiện tại",
                required: false,
                schema: new OA\Schema(
                    type: "integer",
                    minimum: 1,
                    default: 1
                )
            ),
            new OA\Parameter(
                name: "limit",
                in: "query",
                description: "Số sản phẩm mỗi trang (tối đa 100)",
                required: false,
                schema: new OA\Schema(
                    type: "integer",
                    minimum: 1,
                    maximum: 100,
                    default: 10
                )
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy danh sách sản phẩm thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string", example: "Lấy danh sách sản phẩm thành công."),
                        new OA\Property(
                            property: "data",
                            type: "object",
                            additionalProperties: true
                        )
                    ]
                )
            ),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('GET', '/api/products')]
    public function index(): never
    {
        try {
            $filters = [
                'keyword' => trim((string) ($_GET['keyword'] ?? '')),
                'minPrice' => $_GET['minPrice'] ?? '',
                'maxPrice' => $_GET['maxPrice'] ?? '',
                'stock' => $_GET['stock'] ?? 'all',
                'categoryId' => $_GET['categoryId'] ?? null,
                'sortBy' => $_GET['sortBy'] ?? 'created_at',
                'sortOrder' => $_GET['sortOrder'] ?? 'desc',
            ];

            $page = max(1, (int) ($_GET['page'] ?? 1));
            $limit = min(100, max(1, (int) ($_GET['limit'] ?? 10)));

            $result = $this->products->getPublicProducts(
                $filters,
                $page,
                $limit
            );

            $this->respond(200, true, 'Lấy danh sách sản phẩm thành công.', $result);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // GET /api/products/{id}
    #[OA\Get(
        path: "/api/products/{id}",
        tags: ["Products"],
        summary: "Lấy chi tiết sản phẩm",
        description: "Lấy thông tin sản phẩm đã xuất bản, danh sách ảnh chi tiết và thông số kỹ thuật động theo danh mục.",
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1)
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy thông tin sản phẩm thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string"),
                        new OA\Property(property: "data", type: "object", additionalProperties: true)
                    ]
                )
            ),
            new OA\Response(response: 404, description: "Không tìm thấy sản phẩm")
        ]
    )]
    #[Route('GET', '/api/products/{id}')]
    public function show(int $id): never
    {
        try {
            $result = $this->products->getProductDetail($id);

            $this->respond(200, true, 'Lấy thông tin sản phẩm thành công.', $result);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // GET /api/admin/products
    #[OA\Get(
        path: "/api/admin/products",
        tags: ["Products"],
        summary: "Lấy danh sách sản phẩm quản trị",
        description: "Admin xem toàn bộ sản phẩm, bao gồm cả sản phẩm chưa xuất bản. Hỗ trợ tìm kiếm, lọc, sắp xếp và phân trang.",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "keyword",
                in: "query",
                description: "Tìm theo từ khóa sản phẩm",
                required: false,
                schema: new OA\Schema(type: "string")
            ),
            new OA\Parameter(
                name: "categoryId",
                in: "query",
                description: "Lọc theo ID danh mục",
                required: false,
                schema: new OA\Schema(type: "integer", minimum: 1)
            ),
            new OA\Parameter(
                name: "status",
                in: "query",
                description: "Trạng thái sản phẩm",
                required: false,
                schema: new OA\Schema(
                    type: "string",
                    enum: ["draft", "published", "hidden"],
                    example: "published"
                )
            ),
            new OA\Parameter(
                name: "sortBy",
                in: "query",
                description: "Trường sắp xếp",
                required: false,
                schema: new OA\Schema(type: "string", default: "created_at")
            ),
            new OA\Parameter(
                name: "sortOrder",
                in: "query",
                description: "Thứ tự sắp xếp",
                required: false,
                schema: new OA\Schema(
                    type: "string",
                    enum: ["asc", "desc"],
                    default: "desc"
                )
            ),
            new OA\Parameter(
                name: "page",
                in: "query",
                required: false,
                schema: new OA\Schema(type: "integer", minimum: 1, default: 1)
            ),
            new OA\Parameter(
                name: "limit",
                in: "query",
                required: false,
                schema: new OA\Schema(type: "integer", minimum: 1, maximum: 100, default: 10)
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy danh sách sản phẩm thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string"),
                        new OA\Property(property: "data", type: "object", additionalProperties: true)
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin")
        ]
    )]
    #[Route('GET', '/api/admin/products')]
    public function adminIndex(): never
    {
        try {
            $this->requireAdmin();

            $filters = [
                'keyword' => trim((string) ($_GET['keyword'] ?? '')),
                'categoryId' => $_GET['categoryId'] ?? null,
                'status' => $_GET['status'] ?? null,
                'sortBy' => $_GET['sortBy'] ?? 'created_at',
                'sortOrder' => $_GET['sortOrder'] ?? 'desc',
            ];

            $page = max(1, (int) ($_GET['page'] ?? 1));
            $limit = min(100, max(1, (int) ($_GET['limit'] ?? 10)));

            $result = $this->products->getAdminProducts(
                $filters,
                $page,
                $limit
            );

            $this->respond(200, true, 'Lấy danh sách sản phẩm thành công.', $result);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // GET /api/admin/products/{id}
    #[OA\Get(
        path: "/api/admin/products/{id}",
        tags: ["Products"],
        summary: "Lấy chi tiết sản phẩm dành cho Admin",
        description: "Admin có thể xem chi tiết sản phẩm ở mọi trạng thái: draft, published, hidden.",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1)
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy thông tin sản phẩm thành công"
            ),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy sản phẩm")
        ]
    )]
    #[Route('GET', '/api/admin/products/{id}')]
    public function adminShow(int $id): never
    {
        try {
            $this->requireAdmin();

            $result = $this->products->getProductDetail($id, true);

            $this->respond(
                200,
                true,
                'Lấy thông tin sản phẩm thành công.',
                $result
            );
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // POST /api/admin/products
    #[OA\Post(
        path: "/api/admin/products",
        tags: ["Products"],
        summary: "Thêm sản phẩm mới",
        description: "Tạo sản phẩm mới với ảnh đại diện bắt buộc và danh sách ảnh chi tiết tùy chọn.",
        security: [["bearerAuth" => []]],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\MediaType(
                mediaType: "multipart/form-data",
                schema: new OA\Schema(
                    type: "object",
                    required: ["product", "thumbnail"],
                    properties: [
                        new OA\Property(
                            property: "product",
                            type: "string",
                            description: "Nhập toàn bộ thông tin sản phẩm dưới dạng JSON.",
                            example: '{"name":"Sofa Góc L Scandinavian","slug":"sofa-goc-l-scandinavian","sku":"SOFA-005","category_id":1,"short_description":"Sofa góc L phong cách Scandinavian màu kem.","description":"Sofa Scandinavian được thiết kế theo phong cách Bắc Âu tối giản, màu kem nhẹ nhàng, kiểu dáng thanh lịch và đệm ngồi rộng rãi. Phù hợp với nhiều phong cách nội thất.","price":26900000,"stock_quantity":15,"status":"published","specifications":[{"attribute_id":1,"value":"Vải bố"},{"attribute_id":2,"value":"220"}]}'
                        ),
                        new OA\Property(
                            property: "thumbnail",
                            type: "string",
                            format: "binary",
                            description: "Ảnh đại diện sản phẩm (bắt buộc)."
                        ),
                        new OA\Property(
                            property: "images[]",
                            type: "array",
                            items: new OA\Items(
                                type: "string",
                                format: "binary"
                            ),
                            description: "Danh sách ảnh chi tiết (không bắt buộc)."
                        )
                    ]
                )
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Thêm sản phẩm thành công"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 422, description: "Dữ liệu không hợp lệ"),
            new OA\Response(response: 409, description: "Slug hoặc SKU đã tồn tại")
        ]
    )]
    #[Route('POST', '/api/admin/products')]
    public function store(): never
    {
        try {
            $admin = $this->requireAdmin();

            $productData = json_decode(
                $_POST['product'] ?? '',
                true
            );

            if (!is_array($productData)) {
                throw new RuntimeException('Thông tin sản phẩm JSON không hợp lệ.');
            }

            $productId = $this->products->create(
                $productData,
                $_FILES,
                (int) $admin['id']
            );

            $this->respond(201, true, 'Thêm sản phẩm thành công.', ['id' => $productId]);
        } catch (RuntimeException $e) {
            error_log(
                '[ProductController::store] '
                . get_class($e)
                . ': '
                . $e->getMessage()
                . ' in '
                . $e->getFile()
                . ':'
                . $e->getLine()
            );

            error_log($e->getTraceAsString());
            $this->handleException($e);
        }
    }

    // PUT /api/admin/products/{id}
    #[OA\Put(
        path: "/api/admin/products/{id}",
        tags: ["Products"],
        summary: "Cập nhật sản phẩm",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1)
            )
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Sofa phòng khách"),
                    new OA\Property(property: "slug", type: "string"),
                    new OA\Property(property: "sku", type: "string"),
                    new OA\Property(property: "category_id", type: "integer", nullable: true),
                    new OA\Property(property: "short_description", type: "string", nullable: true),
                    new OA\Property(property: "description", type: "string", nullable: true),
                    new OA\Property(property: "price", type: "number", format: "float"),
                    new OA\Property(property: "stock_quantity", type: "integer"),
                    new OA\Property(property: "status", type: "string", enum: ["draft", "published", "inactive"]),
                    new OA\Property(
                        property: "specifications",
                        type: "array",
                        description: "Danh sách thông số; khi gửi trường này, toàn bộ giá trị thông số cũ sẽ được thay thế.",
                        items: new OA\Items(
                            type: "object",
                            required: ["attribute_id", "value"],
                            properties: [
                                new OA\Property(property: "attribute_id", type: "integer", example: 1),
                                new OA\Property(property: "value", type: "string", example: "220")
                            ]
                        )
                    )
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Cập nhật sản phẩm thành công"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy sản phẩm"),
            new OA\Response(response: 409, description: "Slug hoặc SKU đã tồn tại"),
            new OA\Response(response: 422, description: "Dữ liệu không hợp lệ")
        ]
    )]
    #[Route('PUT', '/api/admin/products/{id}')]
    public function update(int $id): never
    {
        try {
            $admin = $this->requireAdmin();
            $data = $this->readJson();

            $this->products->update($id, $data, (int) $admin['id']);

            $this->respond(200, true, 'Cập nhật sản phẩm thành công.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // POST /api/admin/products/{id}/thumbnail
    #[OA\Post(
        path: "/api/admin/products/{id}/thumbnail",
        tags: ["Products"],
        summary: "Cập nhật ảnh đại diện sản phẩm",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1)
            )
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\MediaType(
                mediaType: "multipart/form-data",
                schema: new OA\Schema(
                    type: "object",
                    required: ["thumbnail"],
                    properties: [
                        new OA\Property(property: "thumbnail", type: "string", format: "binary")
                    ]
                )
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Cập nhật ảnh đại diện thành công"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy sản phẩm"),
            new OA\Response(response: 422, description: "File ảnh không hợp lệ")
        ]
    )]
    #[Route('POST', '/api/admin/products/{id}/thumbnail')]
    public function updateThumbnail(int $id): never
    {
        try {
            $this->requireAdmin();

            $file = $_FILES['thumbnail'] ?? null;

            if (!$file) {
                $this->respond(422, false, 'Vui lòng chọn ảnh đại diện.');
            }

            $this->products->updateThumbnail($id, $file);

            $this->respond(200, true, 'Cập nhật ảnh đại diện thành công.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // POST /api/admin/products/{id}/images
    #[OA\Post(
        path: "/api/admin/products/{id}/images",
        tags: ["Products"],
        summary: "Thêm ảnh chi tiết sản phẩm",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1)
            )
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\MediaType(
                mediaType: "multipart/form-data",
                schema: new OA\Schema(
                    type: "object",
                    required: ["images"],
                    properties: [
                        new OA\Property(
                            property: "images[]",
                            type: "array",
                            items: new OA\Items(type: "string", format: "binary")
                        )
                    ]
                )
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Thêm ảnh chi tiết thành công"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy sản phẩm"),
            new OA\Response(response: 422, description: "File ảnh không hợp lệ")
        ]
    )]
    #[Route('POST', '/api/admin/products/{id}/images')]
    public function addImages(int $id): never
    {
        try {
            $this->requireAdmin();

            $files = $_FILES['images'] ?? null;

            if (!$files) {
                $this->respond(422, false, 'Vui lòng chọn ảnh chi tiết.');
            }

            $images = $this->products->addImages($id, $files);

            $this->respond(201, true, 'Thêm ảnh chi tiết thành công.', ['images' => $images]);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // DELETE /api/admin/products/{id}/images/{imageId}
    #[OA\Delete(
        path: "/api/admin/products/{id}/images/{imageId}",
        tags: ["Products"],
        summary: "Xóa ảnh chi tiết sản phẩm",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1)
            ),
            new OA\Parameter(
                name: "imageId",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1)
            )
        ],
        responses: [
            new OA\Response(response: 200, description: "Xóa ảnh sản phẩm thành công"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy sản phẩm hoặc ảnh")
        ]
    )]
    #[Route('DELETE', '/api/admin/products/{id}/images/{imageId}')]
    public function deleteImage(int $id, int $imageId): never
    {
        try {
            $this->requireAdmin();

            $this->products->deleteImage($id, $imageId);

            $this->respond(200, true, 'Xóa ảnh sản phẩm thành công.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    // DELETE /api/admin/products/{id}
    #[OA\Delete(
        path: "/api/admin/products/{id}",
        tags: ["Products"],
        summary: "Xóa sản phẩm",
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1)
            )
        ],
        responses: [
            new OA\Response(response: 200, description: "Xóa sản phẩm thành công"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy sản phẩm")
        ]
    )]
    #[Route('DELETE', '/api/admin/products/{id}')]
    public function destroy(int $id): never
    {
        try {
            $this->requireAdmin();

            $this->products->delete($id);

            $this->respond(200, true, 'Xóa sản phẩm thành công.');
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

        if (
            $adminRoleId === null ||
            (int) $user['roleId'] !== $adminRoleId
        ) {
            throw new RuntimeException(
                'Bạn không có quyền thực hiện chức năng này.',
                403
            );
        }

        return $user;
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
        $status = in_array(
            $e->getCode(),
            [400, 401, 403, 404, 409, 422],
            true
        ) ? $e->getCode() : 500;

        $this->respond(
            $status,
            false,
            $status === 500
                ? 'Đã xảy ra lỗi máy chủ.'
                : $e->getMessage()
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
