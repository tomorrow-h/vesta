<?php

namespace App\Repositories;

use App\Entities\Order;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\PaymentMethod;
use PDO;

class OrderRepository extends BaseRepository
{
    private function mapToEntity(array $row): Order
    {
        $order = new Order(
            orderCode: $row['order_code'],
            userId: (int) $row['user_id'],
            customerName: $row['customer_name'],
            customerEmail: $row['customer_email'],
            customerPhone: $row['customer_phone'],
            shippingAddress: $row['shipping_address'],
            subtotal: (string) $row['subtotal'],
            totalAmount: (string) $row['total_amount'],
            shippingFee: (string) $row['shipping_fee'],
            discountAmount: (string) $row['discount_amount'],
            customerNote: $row['customer_note'],
            paymentMethod: PaymentMethod::from($row['payment_method']),
            paymentStatus: PaymentStatus::from($row['payment_status']),
            orderStatus: OrderStatus::from($row['order_status']),
            placedAt: $row['placed_at'],
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );

        return $order;
    }

    public function findById(int $id): ?Order
    {
        $sql = "SELECT * FROM orders WHERE id = :id LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    public function findByOrderCode(string $orderCode): ?Order
    {
        $sql = "
            SELECT *
            FROM orders
            WHERE order_code = :order_code
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['order_code' => $orderCode]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    public function findByUserId(int $userId): array
    {
        $sql = "
            SELECT *
            FROM orders
            WHERE user_id = :user_id
            ORDER BY placed_at DESC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['user_id' => $userId]);

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    public function findAll(): array
    {
        $sql = "
            SELECT *
            FROM orders
            ORDER BY placed_at DESC
        ";

        $stmt = $this->db->query($sql);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    public function create(Order $order): int
    {
        $sql = "
            INSERT INTO orders (
                order_code,
                user_id,
                customer_name,
                customer_email,
                customer_phone,
                shipping_address,
                customer_note,
                subtotal,
                shipping_fee,
                discount_amount,
                total_amount,
                payment_method,
                payment_status,
                order_status,
                placed_at
            ) VALUES (
                :order_code,
                :user_id,
                :customer_name,
                :customer_email,
                :customer_phone,
                :shipping_address,
                :customer_note,
                :subtotal,
                :shipping_fee,
                :discount_amount,
                :total_amount,
                :payment_method,
                :payment_status,
                :order_status,
                :placed_at
            )
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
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
            'placed_at' => $order->placedAt
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(Order $order): bool
    {
        if ($order->id === null) {
            return false;
        }

        $sql = "
            UPDATE orders
            SET
                customer_name = :customer_name,
                customer_email = :customer_email,
                customer_phone = :customer_phone,
                shipping_address = :shipping_address,
                customer_note = :customer_note,
                subtotal = :subtotal,
                shipping_fee = :shipping_fee,
                discount_amount = :discount_amount,
                total_amount = :total_amount,
                payment_method = :payment_method,
                payment_status = :payment_status,
                order_status = :order_status
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $order->id,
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
            'order_status' => $order->orderStatus->value
        ]);
    }

    /**
     * Cập nhật trạng thái đơn hàng.
     */
    public function updateOrderStatus(
        int $id,
        OrderStatus $status
    ): bool {
        $sql = "
            UPDATE orders
            SET order_status = :status
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $id,
            'status' => $status->value
        ]);
    }

    /**
     * Cập nhật trạng thái thanh toán.
     */
    public function updatePaymentStatus(
        int $id,
        PaymentStatus $status
    ): bool {
        $sql = "
            UPDATE orders
            SET payment_status = :status
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $id,
            'status' => $status->value
        ]);
    }

    /**
     * Xóa đơn hàng.
     */
    public function delete(int $id): bool
    {
        $sql = "DELETE FROM orders WHERE id = :id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['id' => $id]);
    }

    public function findByUserIdPaginated(
        int $userId,
        ?string $status,
        int $page,
        int $limit
    ): array {
        $offset = ($page - 1) * $limit;

        $where = 'WHERE user_id = :user_id';

        if ($status !== null) {
            $where .= ' AND order_status = :status';
        }

        // Tổng số đơn hàng
        $countSql = "
            SELECT COUNT(*)
            FROM orders
            {$where}
        ";

        $countStmt = $this->db->prepare($countSql);

        $countParams = [
            'user_id' => $userId
        ];

        if ($status !== null) {
            $countParams['status'] = $status;
        }

        $countStmt->execute($countParams);

        $total = (int) $countStmt->fetchColumn();

        // Danh sách đơn hàng
        $sql = "
            SELECT o.*,
                (SELECT COALESCE(SUM(i.quantity), 0) FROM order_items i WHERE i.order_id = o.id) AS item_count
            FROM orders o
            {$where}
            ORDER BY o.created_at DESC, o.id DESC
            LIMIT :limit OFFSET :offset
        ";

        $stmt = $this->db->prepare($sql);

        foreach ($countParams as $key => $value) {
            $stmt->bindValue(
                ':' . $key,
                $value,
                \PDO::PARAM_STR
            );
        }

        $stmt->bindValue(':limit', $limit, \PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, \PDO::PARAM_INT);

        $stmt->execute();

        $rows = $stmt->fetchAll(\PDO::FETCH_ASSOC);

        $orders = [];

        foreach ($rows as $row) {
            $order = $this->mapToEntity($row);
            $order->itemCount = (int) $row['item_count'];
            $orders[] = $order;
        }

        return [
            'items' => $orders,
            'pagination' => [
                'current_page' => $page,
                'per_page' => $limit,
                'total' => $total,
                'last_page' => max(1, (int) ceil($total / $limit))
            ]
        ];
    }

    public function findAllPaginated(
        ?string $status,
        ?string $keyword,
        int $page,
        int $limit
    ): array {
        $offset = ($page - 1) * $limit;

        $where = [];
        $params = [];

        if ($status !== null && $status !== '') {
            $where[] = 'o.order_status = :status';
            $params['status'] = $status;
        }

        if ($keyword !== null && $keyword !== '') {
            $where[] = '(
                o.order_code LIKE :order_code
                OR o.customer_name LIKE :customer_name
                OR o.customer_email LIKE :customer_email
                OR o.customer_phone LIKE :customer_phone
            )';

            $params += array_fill_keys(
                ['order_code', 'customer_name', 'customer_email', 'customer_phone'],
                '%' . $keyword . '%'
            );
        }

        $whereSql = count($where) > 0
            ? 'WHERE ' . implode(' AND ', $where)
            : '';

        $summarySql = "
            SELECT COUNT(*) AS total,
                COUNT(CASE WHEN o.order_status = 'completed' THEN 1 END) AS completed_count,
                COALESCE(SUM(CASE WHEN o.order_status = 'completed' THEN o.total_amount END), 0) AS completed_amount
            FROM orders o
            {$whereSql}
        ";

        $summaryStmt = $this->db->prepare($summarySql);
        $summaryStmt->execute($params);

        $summary = $summaryStmt->fetch(PDO::FETCH_ASSOC);
        $total = (int) $summary['total'];

        // Lấy danh sách đơn hàng
        $sql = "
            SELECT o.*
            FROM orders o
            {$whereSql}
            ORDER BY o.placed_at DESC, o.id DESC
            LIMIT :limit OFFSET :offset
        ";

        $stmt = $this->db->prepare($sql);

        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value, PDO::PARAM_STR);
        }

        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);

        $stmt->execute();

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return [
            'items' => array_map(
                fn(array $row) => $this->mapToEntity($row),
                $rows
            ),
            'sales' => [
                'completed_count' => (int) $summary['completed_count'],
                'completed_amount' => (string) $summary['completed_amount'],
            ],
            'pagination' => [
                'current_page' => $page,
                'per_page' => $limit,
                'total' => $total,
                'last_page' => max(1, (int) ceil($total / $limit))
            ]
        ];
    }
}
