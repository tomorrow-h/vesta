<?php

namespace App\Controllers;

use App\Routing\Route;

use App\Services\AuthService;
use App\Services\OrderService;
use App\Repositories\RoleRepository;
use JsonException;
use RuntimeException;
use OpenApi\Attributes as OA;

#[OA\Tag(
    name: "Orders",
    description: "Quản lý đơn hàng của khách hàng"
)]
class OrderController
{
    public function __construct(
        private OrderService $orders,
        private AuthService $auth,
        private RoleRepository $roles
    ) {
    }

    /**
     * GET /api/orders
     * Lấy danh sách đơn hàng của khách hàng đang đăng nhập.
     */
    #[OA\Get(
        path: "/api/orders",
        tags: ["Orders"],
        summary: "Lấy danh sách đơn hàng của tôi",
        description: "Khách hàng xem danh sách đơn hàng của chính mình, hỗ trợ lọc trạng thái và phân trang.",
        security: [["sessionCookie" => []]],
        parameters: [
            new OA\Parameter(
                name: "status",
                in: "query",
                description: "Lọc theo trạng thái đơn hàng",
                required: false,
                schema: new OA\Schema(
                    type: "string",
                    enum: [
                        "pending",
                        "confirmed",
                        "processing",
                        "shipped",
                        "completed",
                        "cancelled"
                    ]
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
                description: "Số đơn hàng mỗi trang",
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
                description: "Lấy danh sách đơn hàng thành công"
            ),
            new OA\Response(
                response: 401,
                description: "Chưa đăng nhập"
            ),
            new OA\Response(
                response: 500,
                description: "Lỗi máy chủ"
            )
        ]
    )]
    #[Route('GET', '/api/orders')]
    public function index(): never
    {
        try {
            $user = $this->requireCustomer();

            $filters = [
                'status' => $_GET['status'] ?? null
            ];

            $page = max(1, (int) ($_GET['page'] ?? 1));
            $limit = min(100, max(1, (int) ($_GET['limit'] ?? 10)));

            $result = $this->orders->getCustomerOrders(
                (int) $user['id'],
                $filters,
                $page,
                $limit
            );

            $this->respond(
                200,
                true,
                'Lấy danh sách đơn hàng thành công.',
                $result
            );
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    /**
     * POST /api/orders
     * Tạo đơn hàng từ giỏ hàng hiện tại.
     */
    #[OA\Post(
        path: "/api/orders",
        tags: ["Orders"],
        summary: "Đặt hàng",
        description: "Tạo đơn hàng từ giỏ hàng hiện tại của khách hàng đang đăng nhập. Thông tin sản phẩm, đơn giá và số lượng được kiểm tra lại ở phía máy chủ.",
        security: [["sessionCookie" => []]],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: "object",
                required: [
                    "customer_name",
                    "customer_email",
                    "customer_phone",
                    "shipping_address"
                ],
                properties: [
                    new OA\Property(
                        property: "customer_name",
                        type: "string",
                        example: "Nguyễn Văn An"
                    ),
                    new OA\Property(
                        property: "customer_email",
                        type: "string",
                        format: "email",
                        example: "an@example.com"
                    ),
                    new OA\Property(
                        property: "customer_phone",
                        type: "string",
                        example: "0901234567"
                    ),
                    new OA\Property(
                        property: "shipping_address",
                        type: "string",
                        example: "123 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh"
                    ),
                    new OA\Property(
                        property: "customer_note",
                        type: "string",
                        nullable: true,
                        example: "Giao hàng giờ hành chính."
                    ),
                    new OA\Property(
                        property: "payment_method",
                        type: "string",
                        enum: ["cod", "bank_transfer", "other"],
                        default: "cod",
                        example: "cod"
                    )
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: "Đặt hàng thành công"
            ),
            new OA\Response(
                response: 400,
                description: "Dữ liệu không hợp lệ hoặc giỏ hàng trống"
            ),
            new OA\Response(
                response: 401,
                description: "Chưa đăng nhập"
            ),
            new OA\Response(
                response: 409,
                description: "Sản phẩm không đủ tồn kho hoặc không còn kinh doanh"
            ),
            new OA\Response(
                response: 422,
                description: "Thông tin đặt hàng không hợp lệ"
            )
        ]
    )]
    #[Route('POST', '/api/orders')]
    public function store(): never
    {
        try {
            $user = $this->requireCustomer();
            $data = $this->readJson();

            $order = $this->orders->create(
                (int) $user['id'],
                $data
            );

            $this->respond(
                201,
                true,
                'Đặt hàng thành công.',
                $order
            );
        } catch (RuntimeException $e) {
            error_log(
                '[OrderController::store] '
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

    /**
     * GET /api/orders/{id}
     * Xem chi tiết đơn hàng của chính khách hàng.
     */
    #[OA\Get(
        path: "/api/orders/{id}",
        tags: ["Orders"],
        summary: "Xem chi tiết đơn hàng",
        description: "Chỉ khách hàng sở hữu đơn hàng mới được xem chi tiết đơn hàng đó.",
        security: [["sessionCookie" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                description: "ID đơn hàng",
                schema: new OA\Schema(
                    type: "integer",
                    minimum: 1
                )
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy chi tiết đơn hàng thành công"
            ),
            new OA\Response(
                response: 401,
                description: "Chưa đăng nhập"
            ),
            new OA\Response(
                response: 403,
                description: "Không có quyền xem đơn hàng"
            ),
            new OA\Response(
                response: 404,
                description: "Không tìm thấy đơn hàng"
            )
        ]
    )]
    #[Route('GET', '/api/orders/{id}')]
    public function show(int $id): never
    {
        try {
            $user = $this->requireCustomer();

            $result = $this->orders->getCustomerOrder(
                $id,
                (int) $user['id']
            );

            $this->respond(
                200,
                true,
                'Lấy thông tin đơn hàng thành công.',
                $result
            );
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    /**
     * POST /api/orders/{id}/cancel
     * Khách hàng hủy đơn hàng đang chờ xác nhận.
     */
    #[OA\Post(
        path: "/api/orders/{id}/cancel",
        tags: ["Orders"],
        summary: "Hủy đơn hàng",
        description: "Khách hàng chỉ được hủy đơn hàng thuộc sở hữu của mình và đang ở trạng thái pending.",
        security: [["sessionCookie" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                description: "ID đơn hàng cần hủy",
                schema: new OA\Schema(
                    type: "integer",
                    minimum: 1
                )
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Hủy đơn hàng thành công"
            ),
            new OA\Response(
                response: 401,
                description: "Chưa đăng nhập"
            ),
            new OA\Response(
                response: 403,
                description: "Không có quyền hủy đơn hàng"
            ),
            new OA\Response(
                response: 404,
                description: "Không tìm thấy đơn hàng"
            ),
            new OA\Response(
                response: 422,
                description: "Đơn hàng không thể hủy"
            )
        ]
    )]

    #[Route('POST', '/api/orders/{id}/cancel')]
    public function cancel(int $id): never
    {
        try {
            $user = $this->requireCustomer();

            $this->orders->cancel(
                $id,
                (int) $user['id']
            );

            $this->respond(
                200,
                true,
                'Hủy đơn hàng thành công.'
            );
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }


    #[OA\Get(
        path: "/api/admin/orders",
        tags: ["Orders"],
        summary: "Admin - Lấy danh sách đơn hàng",
        description: "Quản trị viên lấy danh sách đơn hàng, hỗ trợ lọc theo trạng thái, tìm kiếm theo mã đơn hàng, tên, email, số điện thoại khách hàng và phân trang.",
        security: [["sessionCookie" => []]],
        parameters: [
            new OA\Parameter(
                name: "status",
                in: "query",
                description: "Lọc theo trạng thái đơn hàng",
                required: false,
                schema: new OA\Schema(
                    type: "string",
                    enum: [
                        "pending",
                        "confirmed",
                        "processing",
                        "shipped",
                        "completed",
                        "cancelled"
                    ],
                    example: "pending"
                )
            ),
            new OA\Parameter(
                name: "search",
                in: "query",
                description: "Tìm theo mã đơn hàng, tên, email hoặc số điện thoại khách hàng",
                required: false,
                schema: new OA\Schema(
                    type: "string",
                    example: "ORD20261109001"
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
                description: "Số đơn hàng mỗi trang",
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
                description: "Lấy danh sách đơn hàng thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(
                            property: "success",
                            type: "boolean",
                            example: true
                        ),
                        new OA\Property(
                            property: "message",
                            type: "string",
                            example: "Lấy danh sách đơn hàng thành công."
                        ),
                        new OA\Property(
                            property: "data",
                            properties: [
                                new OA\Property(
                                    property: "orders",
                                    type: "array",
                                    items: new OA\Items(
                                        type: "object",
                                        properties: [
                                            new OA\Property(property: "id", type: "integer", example: 1),
                                            new OA\Property(property: "order_code", type: "string", example: "ORD20261109001"),
                                            new OA\Property(property: "user_id", type: "integer", example: 5),
                                            new OA\Property(property: "customer_name", type: "string", example: "Nguyễn Văn An"),
                                            new OA\Property(property: "customer_email", type: "string", example: "an@example.com"),
                                            new OA\Property(property: "customer_phone", type: "string", example: "0901234567"),
                                            new OA\Property(property: "shipping_address", type: "string", example: "123 Nguyễn Trãi, Quận 1"),
                                            new OA\Property(property: "customer_note", type: "string", nullable: true, example: "Giao giờ hành chính"),
                                            new OA\Property(property: "subtotal", type: "number", example: 1500000),
                                            new OA\Property(property: "shipping_fee", type: "number", example: 0),
                                            new OA\Property(property: "discount_amount", type: "number", example: 0),
                                            new OA\Property(property: "total_amount", type: "number", example: 1500000),
                                            new OA\Property(property: "payment_method", type: "string", example: "cod"),
                                            new OA\Property(property: "payment_status", type: "string", example: "unpaid"),
                                            new OA\Property(property: "order_status", type: "string", example: "pending"),
                                            new OA\Property(property: "placed_at", type: "string", example: "2026-11-09 08:30:00"),
                                            new OA\Property(property: "created_at", type: "string", example: "2026-11-09 08:30:00"),
                                            new OA\Property(property: "updated_at", type: "string", example: "2026-11-09 08:30:00")
                                        ]
                                    )
                                ),
                                new OA\Property(
                                    property: "items",
                                    description: "Danh sách đơn hàng, tương tự orders",
                                    type: "array",
                                    items: new OA\Items(type: "object")
                                ),
                                new OA\Property(
                                    property: "sales",
                                    description: "Tổng hợp đơn hoàn thành theo bộ lọc, trên tất cả các trang",
                                    type: "object",
                                    properties: [
                                        new OA\Property(property: "completed_count", type: "integer", example: 12),
                                        new OA\Property(property: "completed_amount", type: "string", example: "12000000.00")
                                    ]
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
                            ],
                            type: "object"
                        )
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền truy cập"),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('GET', '/api/admin/orders')]
    public function adminIndex(): never
    {
        try {
            $this->requireAdmin();

            $page = max(1, (int) ($_GET['page'] ?? 1));
            $limit = min(100, max(1, (int) ($_GET['limit'] ?? 10)));

            $filters = [
                'status' => $_GET['status'] ?? null,
                'search' => $_GET['search'] ?? null,
            ];

            $result = $this->orders->getAdminOrders(
                $filters,
                $page,
                $limit
            );

            $items = array_map(
                fn($order) => $this->serializeOrder($order),
                $result['items']
            );

            $this->respond(
                200,
                true,
                'Lấy danh sách đơn hàng thành công.',
                [
                    'orders' => $items,
                    'items' => $items,
                    'sales' => $result['sales'],
                    'pagination' => $result['pagination'],
                ]
            );
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Get(
        path: "/api/admin/orders/{id}",
        tags: ["Orders"],
        summary: "Admin - Xem chi tiết đơn hàng",
        description: "Quản trị viên xem thông tin chi tiết đơn hàng và danh sách sản phẩm thuộc đơn hàng.",
        security: [["sessionCookie" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                description: "ID đơn hàng",
                schema: new OA\Schema(
                    type: "integer",
                    minimum: 1,
                    example: 1
                )
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy chi tiết đơn hàng thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string", example: "Lấy chi tiết đơn hàng thành công."),
                        new OA\Property(
                            property: "data",
                            properties: [
                                new OA\Property(
                                    property: "order",
                                    type: "object",
                                    properties: [
                                        new OA\Property(property: "id", type: "integer", example: 1),
                                        new OA\Property(property: "order_code", type: "string", example: "ORD20261109001"),
                                        new OA\Property(property: "user_id", type: "integer", example: 5),
                                        new OA\Property(property: "customer_name", type: "string", example: "Nguyễn Văn An"),
                                        new OA\Property(property: "customer_email", type: "string", example: "an@example.com"),
                                        new OA\Property(property: "customer_phone", type: "string", example: "0901234567"),
                                        new OA\Property(property: "shipping_address", type: "string", example: "123 Nguyễn Trãi, Quận 1"),
                                        new OA\Property(property: "customer_note", type: "string", nullable: true, example: "Giao hàng giờ hành chính"),
                                        new OA\Property(property: "subtotal", type: "number", example: 1500000),
                                        new OA\Property(property: "shipping_fee", type: "number", example: 0),
                                        new OA\Property(property: "discount_amount", type: "number", example: 0),
                                        new OA\Property(property: "total_amount", type: "number", example: 1500000),
                                        new OA\Property(property: "payment_method", type: "string", example: "cod"),
                                        new OA\Property(property: "payment_status", type: "string", example: "unpaid"),
                                        new OA\Property(property: "order_status", type: "string", example: "pending"),
                                        new OA\Property(property: "placed_at", type: "string", example: "2026-11-09 08:30:00"),
                                        new OA\Property(property: "created_at", type: "string", example: "2026-11-09 08:30:00"),
                                        new OA\Property(property: "updated_at", type: "string", example: "2026-11-09 08:30:00")
                                    ]
                                ),
                                new OA\Property(
                                    property: "items",
                                    type: "array",
                                    items: new OA\Items(
                                        type: "object",
                                        properties: [
                                            new OA\Property(property: "id", type: "integer", example: 1),
                                            new OA\Property(property: "order_id", type: "integer", example: 1),
                                            new OA\Property(property: "product_id", type: "integer", nullable: true, example: 10),
                                            new OA\Property(property: "product_name", type: "string", example: "Sofa phòng khách"),
                                            new OA\Property(property: "product_sku", type: "string", example: "SOFA-001"),
                                            new OA\Property(property: "unit_price", type: "number", example: 1500000),
                                            new OA\Property(property: "quantity", type: "integer", example: 1),
                                            new OA\Property(property: "line_total", type: "number", example: 1500000)
                                        ]
                                    )
                                )
                            ],
                            type: "object"
                        )
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền truy cập"),
            new OA\Response(response: 404, description: "Không tìm thấy đơn hàng"),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('GET', '/api/admin/orders/{id}')]
    public function adminShow(int $id): never
    {
        try {
            $this->requireAdmin();

            $result = $this->orders->getAdminOrder($id);

            $this->respond(
                200,
                true,
                'Lấy chi tiết đơn hàng thành công.',
                [
                    'order' => $this->serializeOrder($result['order']),
                    'items' => array_map(
                        fn($item) => $this->serializeOrderItem($item),
                        $result['items']
                    ),
                ]
            );
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Patch(
        path: "/api/admin/orders/{id}/status",
        tags: ["Orders"],
        summary: "Admin - Cập nhật trạng thái đơn hàng",
        description: "Quản trị viên cập nhật trạng thái đơn hàng. Trạng thái được kiểm tra theo quy trình xử lý đơn hàng.",
        security: [["sessionCookie" => []]],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                description: "ID đơn hàng",
                schema: new OA\Schema(
                    type: "integer",
                    minimum: 1,
                    example: 1
                )
            )
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: "object",
                required: ["status"],
                properties: [
                    new OA\Property(
                        property: "status",
                        type: "string",
                        enum: [
                            "confirmed",
                            "processing",
                            "shipped",
                            "completed",
                            "cancelled"
                        ],
                        example: "confirmed",
                        description: "Trạng thái mới của đơn hàng"
                    )
                ],
                example: [
                    "status" => "confirmed"
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: "Cập nhật trạng thái đơn hàng thành công",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "success", type: "boolean", example: true),
                        new OA\Property(property: "message", type: "string", example: "Cập nhật trạng thái đơn hàng thành công."),
                        new OA\Property(
                            property: "data",
                            properties: [
                                new OA\Property(
                                    property: "order",
                                    type: "object",
                                    properties: [
                                        new OA\Property(property: "id", type: "integer", example: 1),
                                        new OA\Property(property: "order_code", type: "string", example: "ORD20261109001"),
                                        new OA\Property(property: "order_status", type: "string", example: "confirmed")
                                    ]
                                )
                            ],
                            type: "object"
                        )
                    ]
                )
            ),
            new OA\Response(response: 400, description: "Dữ liệu không hợp lệ"),
            new OA\Response(response: 401, description: "Chưa đăng nhập"),
            new OA\Response(response: 403, description: "Không có quyền truy cập"),
            new OA\Response(response: 404, description: "Không tìm thấy đơn hàng"),
            new OA\Response(response: 409, description: "Không thể chuyển sang trạng thái mới"),
            new OA\Response(response: 422, description: "Thiếu trạng thái đơn hàng"),
            new OA\Response(response: 500, description: "Lỗi máy chủ")
        ]
    )]
    #[Route('PATCH', '/api/admin/orders/{id}/status')]
    public function adminUpdateStatus(int $id): never
    {
        try {
            $this->requireAdmin();

            $data = $this->readJson();
            $status = trim((string) ($data['status'] ?? ''));

            if ($status === '') {
                throw new RuntimeException(
                    'Vui lòng cung cấp trạng thái đơn hàng.',
                    422
                );
            }

            $this->orders->updateAdminOrderStatus($id, $status);

            $result = $this->orders->getAdminOrder($id);

            $this->respond(
                200,
                true,
                'Cập nhật trạng thái đơn hàng thành công.',
                [
                    'order' => $this->serializeOrder($result['order']),
                ]
            );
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

    private function serializeOrder(object $order): array
    {
        return [
            'id' => $order->id,
            'order_code' => $order->orderCode,
            'user_id' => $order->userId,
            'customer_name' => $order->customerName,
            'customer_email' => $order->customerEmail,
            'customer_phone' => $order->customerPhone,
            'shipping_address' => $order->shippingAddress,
            'customer_note' => $order->customerNote,
            'subtotal' => $order->subtotal,
            'shipping_fee' => $order->shippingFee,
            'discount_amount' => $order->discountAmount,
            'total_amount' => $order->totalAmount,
            'payment_method' => $order->paymentMethod->value,
            'payment_status' => $order->paymentStatus->value,
            'order_status' => $order->orderStatus->value,
            'placed_at' => $order->placedAt,
            'created_at' => $order->createdAt,
            'updated_at' => $order->updatedAt,
        ];
    }

    private function serializeOrderItem(object $item): array
    {
        return [
            'id' => $item->id,
            'order_id' => $item->orderId,
            'product_id' => $item->productId,
            'product_name' => $item->productName,
            'product_sku' => $item->productSku,
            'unit_price' => $item->unitPrice,
            'quantity' => $item->quantity,
            'line_total' => $item->lineTotal,
        ];
    }

    /**
     * Kiểm tra người dùng đã đăng nhập.
     */
    private function requireCustomer(): array
    {
        $user = $this->auth->currentUser();

        if (!$user) {
            throw new RuntimeException(
                'Bạn chưa đăng nhập.',
                401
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
            $this->respond(
                400,
                false,
                'JSON không hợp lệ.'
            );
        }

        if (!is_array($data)) {
            $this->respond(
                400,
                false,
                'Request body phải là JSON object.'
            );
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
