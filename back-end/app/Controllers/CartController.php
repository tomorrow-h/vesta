<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Routing\Route;

use App\Services\CartService;
use App\Services\AuthService;
use App\Repositories\RoleRepository;
use Throwable;
use OpenApi\Attributes as OA;

#[OA\Tag(
    name: "Cart",
    description: "API quản lý giỏ hàng của người dùng"
)]
class CartController
{
    public function __construct(
        private CartService $cartService,
        private AuthService $auth,
        private RoleRepository $roles
    ) {}

    private function getAuthenticatedUserId(): int
    {
        $user = $this->auth->currentUser();

        if (!$user) {
            throw new \RuntimeException(
                'Bạn chưa đăng nhập.',
                401
            );
        }

        return (int) $user['id'];
    }

    /**
     * GET /api/cart
     */
    #[OA\Get(
        path: "/api/cart",
        summary: "Lấy giỏ hàng hiện tại",
        description: "Lấy danh sách sản phẩm trong giỏ hàng của người dùng đang đăng nhập, kèm thông tin sản phẩm và tổng tiền.",
        tags: ["Cart"],
        security: [["bearerAuth" => []]],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy giỏ hàng thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string", example: "Lấy giỏ hàng thành công."),
                        new OA\Property(
                            property: "data",
                            type: "object",
                            properties: [
                                new OA\Property(property: "id", type: "integer", example: 1),
                                new OA\Property(property: "userId", type: "integer", example: 5),
                                new OA\Property(
                                    property: "items",
                                    type: "array",
                                    items: new OA\Items(
                                        type: "object",
                                        properties: [
                                            new OA\Property(property: "id", type: "integer", example: 10),
                                            new OA\Property(property: "productId", type: "integer", example: 14),
                                            new OA\Property(property: "productName", type: "string", example: "Ghế sofa phòng khách"),
                                            new OA\Property(property: "slug", type: "string", example: "ghe-sofa-phong-khach"),
                                            new OA\Property(property: "price", type: "number", format: "float", example: 5500000),
                                            new OA\Property(property: "quantity", type: "integer", example: 2),
                                            new OA\Property(property: "stockQuantity", type: "integer", example: 20),
                                            new OA\Property(property: "thumbnailImage", type: "string", example: "https://res.cloudinary.com/demo/sofa.jpg")
                                        ]
                                    )
                                ),
                                new OA\Property(property: "totalItems", type: "integer", example: 2),
                                new OA\Property(property: "totalQuantity", type: "integer", example: 3),
                                new OA\Property(property: "totalAmount", type: "number", format: "float", example: 11000000)
                            ]
                        )
                    ]
                )
            ),
            new OA\Response(
                response: 401,
                description: "Chưa đăng nhập hoặc token không hợp lệ"
            ),
            new OA\Response(
                response: 500,
                description: "Lỗi máy chủ"
            )
        ]
    )]
    #[Route('GET', '/api/cart')]
    public function index(): void
    {
        try {
            $userId = $this->getAuthenticatedUserId();
            $cart = $this->cartService->getCart($userId);

            $this->success('Lấy giỏ hàng thành công.', $cart);
        } catch (Throwable $e) {
            $this->handleException($e);
        }
    }

    /**
     * POST /api/cart/items
     */
    #[OA\Post(
        path: "/api/cart/items",
        summary: "Thêm sản phẩm vào giỏ hàng",
        description: "Thêm sản phẩm vào giỏ hàng. Nếu sản phẩm đã tồn tại, số lượng sẽ được cộng thêm.",
        tags: ["Cart"],
        security: [["bearerAuth" => []]],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["productId"],
                properties: [
                    new OA\Property(property: "productId", type: "integer", example: 14),
                    new OA\Property(property: "quantity", type: "integer", minimum: 1, example: 2)
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: "Thêm sản phẩm thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string", example: "Thêm sản phẩm vào giỏ hàng thành công."),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            ),
            new OA\Response(response: 400, description: "Dữ liệu JSON không hợp lệ"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 404, description: "Không tìm thấy sản phẩm"),
            new OA\Response(response: 409, description: "Số lượng vượt quá tồn kho"),
            new OA\Response(response: 422, description: "Dữ liệu đầu vào không hợp lệ"),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('POST', '/api/cart/items')]
    public function store(): void
    {
        try {
            $userId = $this->getAuthenticatedUserId();
            $input = $this->getJsonInput();

            $productId = (int) ($input['productId'] ?? 0);
            $quantity = (int) ($input['quantity'] ?? 1);

            if ($productId <= 0) {
                throw new \RuntimeException('ID sản phẩm không hợp lệ.', 422);
            }

            $cart = $this->cartService->addItem($userId, $productId, $quantity);

            $this->success(
                'Thêm sản phẩm vào giỏ hàng thành công.',
                $cart,
                201
            );
        } catch (Throwable $e) {
            $this->handleException($e);
        }
    }

    /**
     * PUT /api/cart/items/{id}
     */
    #[OA\Put(
        path: "/api/cart/items/{id}",
        summary: "Cập nhật số lượng sản phẩm trong giỏ hàng",
        description: "Thay đổi số lượng của một sản phẩm trong giỏ hàng của người dùng đang đăng nhập.",
        tags: ["Cart"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                description: "ID của cart item",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1),
                example: 10
            )
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["quantity"],
                properties: [
                    new OA\Property(property: "quantity", type: "integer", minimum: 1, example: 3)
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: "Cập nhật giỏ hàng thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string", example: "Cập nhật giỏ hàng thành công."),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 404, description: "Không tìm thấy sản phẩm trong giỏ hàng"),
            new OA\Response(response: 409, description: "Số lượng vượt quá tồn kho"),
            new OA\Response(response: 422, description: "Số lượng không hợp lệ"),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('PUT', '/api/cart/items/{id}')]
    public function update(int $id): void
    {
        try {
            $userId = $this->getAuthenticatedUserId();
            $input = $this->getJsonInput();

            $quantity = (int) ($input['quantity'] ?? 0);

            $cart = $this->cartService->updateItem($userId, $id, $quantity);

            $this->success('Cập nhật giỏ hàng thành công.', $cart);
        } catch (Throwable $e) {
            $this->handleException($e);
        }
    }

    /**
     * DELETE /api/cart/items/{id}
     */
    #[OA\Delete(
        path: "/api/cart/items/{id}",
        summary: "Xóa sản phẩm khỏi giỏ hàng",
        description: "Xóa một sản phẩm khỏi giỏ hàng của người dùng đang đăng nhập.",
        tags: ["Cart"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                description: "ID của cart item",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1),
                example: 10
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Xóa sản phẩm thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string", example: "Xóa sản phẩm khỏi giỏ hàng thành công."),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 404, description: "Không tìm thấy sản phẩm trong giỏ hàng"),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('DELETE', '/api/cart/items/{id}')]
    public function destroy(int $id): void
    {
        try {
            $userId = $this->getAuthenticatedUserId();

            $cart = $this->cartService->removeItem($userId, $id);

            $this->success(
                'Xóa sản phẩm khỏi giỏ hàng thành công.',
                $cart
            );
        } catch (Throwable $e) {
            $this->handleException($e);
        }
    }

    /**
     * DELETE /api/cart
     */
    #[OA\Delete(
        path: "/api/cart",
        summary: "Xóa toàn bộ giỏ hàng",
        description: "Xóa tất cả sản phẩm trong giỏ hàng của người dùng đang đăng nhập.",
        tags: ["Cart"],
        security: [["bearerAuth" => []]],
        responses: [
            new OA\Response(
                response: 200,
                description: "Xóa giỏ hàng thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string", example: "Xóa giỏ hàng thành công."),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('DELETE', '/api/cart')]
    public function clear(): void
    {
        try {
            $userId = $this->getAuthenticatedUserId();

            $cart = $this->cartService->clearCart($userId);

            $this->success('Xóa giỏ hàng thành công.', $cart);
        } catch (Throwable $e) {
            $this->handleException($e);
        }
    }

    /**
     * GET /api/admin/carts
     */
    #[OA\Get(
        path: "/api/admin/carts",
        summary: "Admin - Lấy danh sách giỏ hàng",
        description: "Lấy danh sách giỏ hàng của khách hàng, hỗ trợ tìm kiếm, lọc và phân trang.",
        tags: ["Cart"],
        security: [["sessionCookie" => []]],
        parameters: [
            new OA\Parameter(
                name: "search",
                in: "query",
                required: false,
                description: "Tìm theo tên, email hoặc username khách hàng",
                schema: new OA\Schema(type: "string"),
                example: "nguyen"
            ),
            new OA\Parameter(
                name: "status",
                in: "query",
                required: false,
                description: "Trạng thái giỏ hàng",
                schema: new OA\Schema(
                    type: "string",
                    enum: ["active", "empty"]
                ),
                example: "active"
            ),
            new OA\Parameter(
                name: "page",
                in: "query",
                required: false,
                schema: new OA\Schema(type: "integer", minimum: 1),
                example: 1
            ),
            new OA\Parameter(
                name: "limit",
                in: "query",
                required: false,
                schema: new OA\Schema(type: "integer", minimum: 1, maximum: 100),
                example: 10
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy danh sách giỏ hàng thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string", example: "Lấy danh sách giỏ hàng thành công."),
                        new OA\Property(
                            property: "data",
                            type: "object",
                            properties: [
                                new OA\Property(
                                    property: "items",
                                    type: "array",
                                    items: new OA\Items(
                                        type: "object",
                                        properties: [
                                            new OA\Property(property: "id", type: "integer", example: 1),
                                            new OA\Property(property: "userId", type: "integer", example: 5),
                                            new OA\Property(property: "customerName", type: "string", example: "Nguyễn Văn A"),
                                            new OA\Property(property: "customerEmail", type: "string", example: "a@gmail.com"),
                                            new OA\Property(property: "username", type: "string", example: "nguyenvana"),
                                            new OA\Property(property: "totalItems", type: "integer", example: 3),
                                            new OA\Property(property: "totalQuantity", type: "integer", example: 5),
                                            new OA\Property(property: "totalAmount", type: "number", format: "float", example: 15000000),
                                            new OA\Property(property: "status", type: "string", enum: ["active", "empty"], example: "active"),
                                            new OA\Property(property: "createdAt", type: "string", format: "date-time"),
                                            new OA\Property(property: "updatedAt", type: "string", format: "date-time")
                                        ]
                                    )
                                ),
                                new OA\Property(
                                    property: "pagination",
                                    type: "object",
                                    properties: [
                                        new OA\Property(property: "current_page", type: "integer", example: 1),
                                        new OA\Property(property: "per_page", type: "integer", example: 10),
                                        new OA\Property(property: "total", type: "integer", example: 25),
                                        new OA\Property(property: "last_page", type: "integer", example: 3)
                                    ]
                                )
                            ]
                        )
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 422, description: "Bộ lọc không hợp lệ"),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('GET', '/api/admin/carts')]
    public function adminIndex(): void
    {
        try {
            $this->requireAdmin();

            $filters = [
                'search' => $_GET['search'] ?? '',
                'status' => $_GET['status'] ?? null,
                'page' => $_GET['page'] ?? 1,
                'limit' => $_GET['limit'] ?? 10,
            ];

            $result = $this->cartService->getAdminCarts($filters);

            $this->success(
                'Lấy danh sách giỏ hàng thành công.',
                $result
            );
        } catch (Throwable $e) {
            $this->handleException($e);
        }
    }

    /**
     * GET /api/admin/carts/{id}
     */
    #[OA\Get(
        path: "/api/admin/carts/{id}",
        summary: "Admin - Xem chi tiết giỏ hàng",
        description: "Lấy thông tin khách hàng và danh sách sản phẩm trong giỏ hàng.",
        tags: ["Cart"],
        security: [["sessionCookie" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1),
                example: 1
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy chi tiết giỏ hàng thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string", example: "Lấy chi tiết giỏ hàng thành công."),
                        new OA\Property(
                            property: "data",
                            type: "object",
                            properties: [
                                new OA\Property(property: "id", type: "integer", example: 1),
                                new OA\Property(property: "userId", type: "integer", example: 5),
                                new OA\Property(property: "customerName", type: "string", example: "Nguyễn Văn A"),
                                new OA\Property(property: "customerEmail", type: "string", example: "a@gmail.com"),
                                new OA\Property(property: "username", type: "string", example: "nguyenvana"),
                                new OA\Property(
                                    property: "items",
                                    type: "array",
                                    items: new OA\Items(
                                        type: "object",
                                        properties: [
                                            new OA\Property(property: "id", type: "integer", example: 10),
                                            new OA\Property(property: "productId", type: "integer", example: 14),
                                            new OA\Property(property: "productName", type: "string", example: "Ghế sofa"),
                                            new OA\Property(property: "productSlug", type: "string", example: "ghe-sofa"),
                                            new OA\Property(property: "price", type: "number", format: "float", example: 5000000),
                                            new OA\Property(property: "quantity", type: "integer", example: 2),
                                            new OA\Property(property: "stockQuantity", type: "integer", example: 20),
                                            new OA\Property(property: "thumbnailImage", type: "string", example: "https://example.com/sofa.jpg"),
                                            new OA\Property(property: "subtotal", type: "number", format: "float", example: 10000000)
                                        ]
                                    )
                                ),
                                new OA\Property(property: "totalItems", type: "integer", example: 1),
                                new OA\Property(property: "totalQuantity", type: "integer", example: 2),
                                new OA\Property(property: "totalAmount", type: "number", format: "float", example: 10000000),
                                new OA\Property(property: "createdAt", type: "string", format: "date-time"),
                                new OA\Property(property: "updatedAt", type: "string", format: "date-time")
                            ]
                        )
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy giỏ hàng"),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('GET', '/api/admin/carts/{id}')]
    public function adminShow(int $id): void
    {
        try {
            $this->requireAdmin();

            $cart = $this->cartService->getAdminCartDetail($id);

            $this->success(
                'Lấy chi tiết giỏ hàng thành công.',
                $cart
            );
        } catch (Throwable $e) {
            $this->handleException($e);
        }
    }

    /**
     * DELETE /api/admin/carts/{id}
     */
    #[OA\Delete(
        path: "/api/admin/carts/{id}",
        summary: "Admin - Xóa giỏ hàng",
        description: "Xóa giỏ hàng và toàn bộ sản phẩm bên trong giỏ hàng đó.",
        tags: ["Cart"],
        security: [["sessionCookie" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer", minimum: 1),
                example: 1
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Xóa giỏ hàng thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string", example: "Xóa giỏ hàng thành công."),
                        new OA\Property(property: "data", type: "object")
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền Admin"),
            new OA\Response(response: 404, description: "Không tìm thấy giỏ hàng"),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('DELETE', '/api/admin/carts/{id}')]
    public function adminDestroy(int $id): void
    {
        try {
            $this->requireAdmin();

            $this->cartService->deleteAdminCart($id);

            $this->success(
                'Xóa giỏ hàng thành công.',
                []
            );
        } catch (Throwable $e) {
            $this->handleException($e);
        }
    }

    private function requireAdmin(): array
    {
        $user = $this->auth->currentUser();

        if (!$user) {
            throw new \RuntimeException(
                'Bạn chưa đăng nhập.',
                401
            );
        }

        $adminRoleId = $this->roles->findIdByName('ADMIN');

        if (
            $adminRoleId === null ||
            (int) $user['roleId'] !== $adminRoleId
        ) {
            throw new \RuntimeException(
                'Bạn không có quyền thực hiện chức năng này.',
                403
            );
        }

        return $user;
    }

    private function getJsonInput(): array
    {
        $raw = file_get_contents('php://input');

        if (!$raw) {
            return [];
        }

        $data = json_decode($raw, true);

        if (!is_array($data)) {
            throw new \RuntimeException('Dữ liệu JSON không hợp lệ.', 400);
        }

        return $data;
    }

    private function success(
        string $message,
        array $data,
        int $statusCode = 200
    ): void {
        http_response_code($statusCode);

        echo json_encode([
            'success' => true,
            'message' => $message,
            'data' => $data,
        ], JSON_UNESCAPED_UNICODE);
    }

    private function handleException(Throwable $e): void
    {
        $statusCode = (int) $e->getCode();

        if (!in_array($statusCode, [400, 401, 403, 404, 409, 422], true)) {
            $statusCode = 500;
        }

        if ($statusCode === 500) {
            error_log($e->__toString());
        }

        http_response_code($statusCode);

        echo json_encode([
            'success' => false,
            'message' => $statusCode === 500
                ? 'Đã xảy ra lỗi máy chủ.'
                : $e->getMessage(),
            'data' => (object) [],
        ], JSON_UNESCAPED_UNICODE);
    }
}