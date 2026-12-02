<?php

namespace App\Services;

use App\Entities\Order;
use App\Entities\OrderItem;
use App\Enums\OrderStatus;
use App\Enums\PaymentMethod;
use App\Enums\PaymentStatus;
use App\Enums\ProductStatus;
use App\Repositories\CartRepository;
use App\Repositories\CartItemRepository;
use App\Repositories\OrderRepository;
use App\Repositories\OrderItemRepository;
use App\Repositories\ProductRepository;
use PDO;
use RuntimeException;
use Throwable;

class OrderService
{
    private PDO $db;

    public function __construct(
        private OrderRepository $orders,
        private OrderItemRepository $orderItems,
        private CartRepository $carts,
        private CartItemRepository $cartItems,
        private ProductRepository $products
    ) {
        $this->db = $this->orders->getConnection();
    }

    /**
     * Tạo đơn hàng từ giỏ hàng của người dùng.
     */
    public function create(int $userId, array $data): array
    {
        $customerName = trim((string) ($data['customer_name'] ?? ''));
        $customerEmail = trim((string) ($data['customer_email'] ?? ''));
        $customerPhone = trim((string) ($data['customer_phone'] ?? ''));
        $shippingAddress = trim((string) ($data['shipping_address'] ?? ''));
        $customerNote = trim((string) ($data['customer_note'] ?? ''));

        if (
            $customerName === '' ||
            $customerEmail === '' ||
            $customerPhone === '' ||
            $shippingAddress === ''
        ) {
            throw new RuntimeException('Vui lòng nhập đầy đủ thông tin nhận hàng.');
        }

        if (!filter_var($customerEmail, FILTER_VALIDATE_EMAIL)) {
            throw new RuntimeException('Email không hợp lệ.');
        }

        $paymentMethodValue = strtolower(
            trim((string) ($data['payment_method'] ?? 'cod'))
        );

        $paymentMethod = PaymentMethod::tryFrom($paymentMethodValue);

        if (!$paymentMethod) {
            throw new RuntimeException('Phương thức thanh toán không hợp lệ.');
        }

        $this->db->beginTransaction();

        try {
            $cart = $this->carts->findByUserId($userId);

            if (!$cart) {
                throw new RuntimeException('Giỏ hàng không tồn tại.');
            }

            $items = $this->cartItems->findByCartId($cart->id);

            if (empty($items)) {
                throw new RuntimeException('Giỏ hàng đang trống.');
            }

            $subtotalCents = 0;
            $orderProducts = [];

            foreach ($items as $item) {
                $productId = (int) $item['product_id'];
                $quantity = (int) $item['quantity'];

                if ($quantity <= 0) {
                    throw new RuntimeException('Số lượng sản phẩm không hợp lệ.');
                }

                // Lấy lại sản phẩm từ database, không tin dữ liệu giá từ giỏ hàng.
                $product = $this->products->findById($productId);

                if (!$product) {
                    throw new RuntimeException(
                        'Một sản phẩm trong giỏ hàng không còn tồn tại.'
                    );
                }

                if ($product->status !== ProductStatus::PUBLISHED) {
                    throw new RuntimeException(
                        "Sản phẩm {$product->name} hiện không được kinh doanh."
                    );
                }

                if ($product->stockQuantity < $quantity) {
                    throw new RuntimeException(
                        "Sản phẩm {$product->name} không đủ số lượng tồn kho."
                    );
                }

                $unitPriceCents = $this->toCents($product->price);
                $lineTotalCents = $unitPriceCents * $quantity;

                $subtotalCents += $lineTotalCents;

                $orderProducts[] = [
                    'product' => $product,
                    'product_id' => $productId,
                    'product_name' => $product->name,
                    'product_sku' => $product->sku,
                    'unit_price' => $this->fromCents($unitPriceCents),
                    'quantity' => $quantity,
                    'line_total' => $this->fromCents($lineTotalCents),
                ];
            }

            // Có thể thay đổi chính sách phí vận chuyển tại đây.
            $shippingFeeCents = 0;
            $discountCents = 0;
            $totalCents = $subtotalCents + $shippingFeeCents - $discountCents;

            if ($totalCents < 0) {
                throw new RuntimeException('Tổng tiền đơn hàng không hợp lệ.');
            }

            $orderCode = $this->generateOrderCode();

            $order = new Order(
                orderCode: $orderCode,
                userId: $userId,
                customerName: $customerName,
                customerEmail: $customerEmail,
                customerPhone: $customerPhone,
                shippingAddress: $shippingAddress,
                subtotal: $this->fromCents($subtotalCents),
                totalAmount: $this->fromCents($totalCents),
                paymentMethod: $paymentMethod,
                customerNote: $customerNote !== '' ? $customerNote : null,
                shippingFee: $this->fromCents($shippingFeeCents),
                discountAmount: $this->fromCents($discountCents),
                paymentStatus: PaymentStatus::UNPAID,
                orderStatus: OrderStatus::PENDING,
                placedAt: date('Y-m-d H:i:s')
            );

            $orderId = $this->orders->create($order);

            if ($orderId <= 0) {
                throw new RuntimeException('Không thể tạo đơn hàng.');
            }

            foreach ($orderProducts as $item) {
                // Trừ tồn kho có điều kiện để tránh bán vượt số lượng.
                $stockUpdated = $this->products->decreaseStock(
                    $item['product_id'],
                    $item['quantity']
                );

                if (!$stockUpdated) {
                    throw new RuntimeException(
                        "Sản phẩm {$item['product_name']} vừa hết hàng hoặc không đủ tồn kho."
                    );
                }

                $orderItem = new OrderItem(
                    orderId: $orderId,
                    productId: $item['product_id'],
                    productName: $item['product_name'],
                    productSku: $item['product_sku'],
                    unitPrice: $item['unit_price'],
                    quantity: $item['quantity'],
                    lineTotal: $item['line_total']
                );

                $this->orderItems->create($orderItem);
            }

            // Chỉ xóa giỏ hàng sau khi đã tạo đơn và trừ kho thành công.
            $this->cartItems->deleteByCartId($cart->id);

            $this->db->commit();

            return [
                'order_id' => $orderId,
                'order_code' => $orderCode,
                'subtotal' => $this->fromCents($subtotalCents),
                'shipping_fee' => $this->fromCents($shippingFeeCents),
                'discount_amount' => $this->fromCents($discountCents),
                'total_amount' => $this->fromCents($totalCents),
                'payment_method' => $paymentMethod->value,
                'payment_status' => PaymentStatus::UNPAID->value,
                'order_status' => OrderStatus::PENDING->value,
            ];
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }

            throw $e;
        }
    }

    /**
     * Khách hàng hủy đơn khi đơn vẫn đang chờ xác nhận.
     */
    public function cancel(int $orderId, int $userId): bool
    {
        $this->db->beginTransaction();

        try {
            $order = $this->orders->findById($orderId);

            if (!$order || $order->userId !== $userId) {
                throw new RuntimeException('Không tìm thấy đơn hàng.');
            }

            if ($order->orderStatus !== OrderStatus::PENDING) {
                throw new RuntimeException(
                    'Chỉ có thể hủy đơn hàng đang chờ xác nhận.'
                );
            }

            $items = $this->orderItems->findByOrderId($orderId);

            foreach ($items as $item) {
                if ($item->productId !== null) {
                    $this->products->increaseStock(
                        $item->productId,
                        $item->quantity
                    );
                }
            }

            $updated = $this->orders->updateOrderStatus(
                $orderId,
                OrderStatus::CANCELLED
            );

            if (!$updated) {
                throw new RuntimeException('Không thể hủy đơn hàng.');
            }

            $this->db->commit();

            return true;
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }

            throw $e;
        }
    }

    /**
     * Chi tiết đơn hàng của khách hàng.
     */
    public function getCustomerOrder(int $orderId, int $userId): array
    {
        $order = $this->orders->findById($orderId);

        if (!$order || $order->userId !== $userId) {
            throw new RuntimeException('Không tìm thấy đơn hàng.');
        }

        return [
            'order' => $order,
            'items' => $this->orderItems->findByOrderId($orderId),
        ];
    }

    /**
     * Tạo mã đơn hàng.
     */
    private function generateOrderCode(): string
    {
        return 'VST' . date('YmdHis') . strtoupper(
            substr(bin2hex(random_bytes(4)), 0, 6)
        );
    }

    /**
     * Chuyển DECIMAL thành số nguyên cent để tính tiền.
     */
    private function toCents(string|int|float $amount): int
    {
        return (int) round((float) $amount * 100);
    }

    /**
     * Chuyển cent thành chuỗi DECIMAL.
     */
    private function fromCents(int $cents): string
    {
        return number_format($cents / 100, 2, '.', '');
    }

    /**
     * Lấy danh sách đơn hàng của khách hàng.
     */
    public function getCustomerOrders(
        int $userId,
        array $filters = [],
        int $page = 1,
        int $limit = 10
    ): array {
        $page = max(1, $page);
        $limit = min(100, max(1, $limit));

        $status = $filters['status'] ?? null;

        if ($status !== null && $status !== '') {
            $validStatuses = [
                'pending',
                'confirmed',
                'processing',
                'shipped',
                'completed',
                'cancelled'
            ];

            if (!in_array($status, $validStatuses, true)) {
                throw new RuntimeException(
                    'Trạng thái đơn hàng không hợp lệ.',
                    422
                );
            }
        } else {
            $status = null;
        }

        return $this->orders->findByUserIdPaginated(
            $userId,
            $status,
            $page,
            $limit
        );
    }

    public function getAdminOrders(
        array $filters = [],
        int $page = 1,
        int $limit = 10
    ): array {
        $page = max(1, $page);
        $limit = min(100, max(1, $limit));

        $status = $filters['status'] ?? null;
        $keyword = trim((string) ($filters['search'] ?? ''));

        $validStatuses = [
            'pending',
            'confirmed',
            'processing',
            'shipped',
            'completed',
            'cancelled'
        ];

        if (
            $status !== null &&
            $status !== '' &&
            !in_array($status, $validStatuses, true)
        ) {
            throw new RuntimeException(
                'Trạng thái đơn hàng không hợp lệ.',
                422
            );
        }

        return $this->orders->findAllPaginated(
            $status !== '' ? $status : null,
            $keyword !== '' ? $keyword : null,
            $page,
            $limit
        );
    }

    public function getAdminOrder(int $orderId): array
    {
        $order = $this->orders->findById($orderId);

        if (!$order) {
            throw new RuntimeException('Không tìm thấy đơn hàng.', 404);
        }

        return [
            'order' => $order,
            'items' => $this->orderItems->findByOrderId($orderId)
        ];
    }

    public function updateAdminOrderStatus(
        int $orderId,
        string $newStatus
    ): bool {
        $status = OrderStatus::tryFrom($newStatus);

        if (!$status) {
            throw new RuntimeException(
                'Trạng thái đơn hàng không hợp lệ.',
                422
            );
        }

        $this->db->beginTransaction();

        try {
            $order = $this->orders->findById($orderId);

            if (!$order) {
                throw new RuntimeException('Không tìm thấy đơn hàng.', 404);
            }

            $currentStatus = $order->orderStatus;

            // Không cho cập nhật đơn đã hoàn thành hoặc đã hủy.
            if (
                $currentStatus === OrderStatus::COMPLETED ||
                $currentStatus === OrderStatus::CANCELLED
            ) {
                throw new RuntimeException(
                    'Đơn hàng đã kết thúc, không thể thay đổi trạng thái.',
                    422
                );
            }

            // Kiểm tra luồng chuyển trạng thái.
            $allowedTransitions = [
                'pending' => ['confirmed', 'cancelled'],
                'confirmed' => ['processing', 'cancelled'],
                'processing' => ['shipped', 'cancelled'],
                'shipped' => ['completed'],
            ];

            $currentValue = $currentStatus->value;
            $newValue = $status->value;

            if (
                !in_array(
                    $newValue,
                    $allowedTransitions[$currentValue] ?? [],
                    true
                )
            ) {
                throw new RuntimeException(
                    "Không thể chuyển đơn hàng từ {$currentValue} sang {$newValue}.",
                    422
                );
            }

            // Nếu hủy đơn, hoàn lại số lượng tồn kho.
            if ($status === OrderStatus::CANCELLED) {
                $items = $this->orderItems->findByOrderId($orderId);

                foreach ($items as $item) {
                    if ($item->productId !== null) {
                        $this->products->increaseStock(
                            $item->productId,
                            $item->quantity
                        );
                    }
                }
            }

            $updated = $this->orders->updateOrderStatus(
                $orderId,
                $status
            );

            if (!$updated) {
                throw new RuntimeException(
                    'Không thể cập nhật trạng thái đơn hàng.'
                );
            }

            $this->db->commit();

            return true;
        } catch (Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }

            throw $e;
        }
    }
}