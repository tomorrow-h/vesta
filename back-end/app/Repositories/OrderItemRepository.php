<?php

namespace App\Repositories;

use App\Entities\OrderItem;
use PDO;

class OrderItemRepository extends BaseRepository
{
    private function mapToEntity(array $row): OrderItem
    {
        return new OrderItem(
            orderId: (int) $row['order_id'],
            productName: $row['product_name'],
            unitPrice: (string) $row['unit_price'],
            quantity: (int) $row['quantity'],
            lineTotal: (string) $row['line_total'],
            productId: $row['product_id'] !== null
                ? (int) $row['product_id']
                : null,
            productSku: $row['product_sku'],
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );
    }

    public function findById(int $id): ?OrderItem
    {
        $sql = "
            SELECT *
            FROM order_items
            WHERE id = :id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * Lấy danh sách sản phẩm trong đơn hàng.
     *
     * @return OrderItem[]
     */
    public function findByOrderId(int $orderId): array
    {
        $sql = "
            SELECT *
            FROM order_items
            WHERE order_id = :order_id
            ORDER BY id ASC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['order_id' => $orderId]);

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    public function create(OrderItem $item): int
    {
        $sql = "
            INSERT INTO order_items (
                order_id,
                product_id,
                product_name,
                product_sku,
                unit_price,
                quantity,
                line_total
            ) VALUES (
                :order_id,
                :product_id,
                :product_name,
                :product_sku,
                :unit_price,
                :quantity,
                :line_total
            )
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            'order_id' => $item->orderId,
            'product_id' => $item->productId,
            'product_name' => $item->productName,
            'product_sku' => $item->productSku,
            'unit_price' => $item->unitPrice,
            'quantity' => $item->quantity,
            'line_total' => $item->lineTotal
        ]);

        return (int) $this->db->lastInsertId();
    }

    /**
     * Thêm nhiều sản phẩm vào cùng một đơn hàng.
     */
    public function createMany(array $items): void
    {
        $sql = "
            INSERT INTO order_items (
                order_id,
                product_id,
                product_name,
                product_sku,
                unit_price,
                quantity,
                line_total
            ) VALUES (
                :order_id,
                :product_id,
                :product_name,
                :product_sku,
                :unit_price,
                :quantity,
                :line_total
            )
        ";

        $stmt = $this->db->prepare($sql);

        foreach ($items as $item) {
            $stmt->execute([
                'order_id' => $item->orderId,
                'product_id' => $item->productId,
                'product_name' => $item->productName,
                'product_sku' => $item->productSku,
                'unit_price' => $item->unitPrice,
                'quantity' => $item->quantity,
                'line_total' => $item->lineTotal
            ]);
        }
    }

    public function delete(int $id): bool
    {
        $sql = "DELETE FROM order_items WHERE id = :id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['id' => $id]);
    }

    public function deleteByOrderId(int $orderId): bool
    {
        $sql = "
            DELETE FROM order_items
            WHERE order_id = :order_id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['order_id' => $orderId]);
    }
}