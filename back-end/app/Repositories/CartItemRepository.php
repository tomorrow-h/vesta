<?php

namespace App\Repositories;

use App\Entities\CartItem;
use PDO;

class CartItemRepository extends BaseRepository
{
    private function mapToEntity(array $row): CartItem
    {
        $item = new CartItem(
            cartId: (int) $row['cart_id'],
            productId: (int) $row['product_id'],
            quantity: (int) $row['quantity'],
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );

        return $item;
    }

    public function findById(int $id): ?CartItem
    {
        $sql = "SELECT * FROM cart_items WHERE id = :id LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    public function findByCartId(int $cartId): array
    {
        $sql = "
            SELECT
                ci.id,
                ci.cart_id,
                ci.product_id,
                ci.quantity,
                ci.created_at,
                ci.updated_at,

                p.name AS product_name,
                p.slug AS product_slug,
                p.price AS product_price,
                p.stock_quantity,
                p.thumbnail_image,
                p.status AS product_status

            FROM cart_items ci
            INNER JOIN products p
                ON p.id = ci.product_id

            WHERE ci.cart_id = :cart_id

            ORDER BY ci.created_at DESC, ci.id DESC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['cart_id' => $cartId]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findByCartAndProduct(
        int $cartId,
        int $productId
    ): ?CartItem {
        $sql = "
            SELECT *
            FROM cart_items
            WHERE cart_id = :cart_id
              AND product_id = :product_id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'cart_id' => $cartId,
            'product_id' => $productId
        ]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    public function create(CartItem $item): int
    {
        $sql = "
            INSERT INTO cart_items (
                cart_id,
                product_id,
                quantity
            ) VALUES (
                :cart_id,
                :product_id,
                :quantity
            )
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'cart_id' => $item->cartId,
            'product_id' => $item->productId,
            'quantity' => $item->quantity
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(CartItem $item): bool
    {
        if ($item->id === null) {
            return false;
        }

        $sql = "
            UPDATE cart_items
            SET quantity = :quantity
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $item->id,
            'quantity' => $item->quantity
        ]);
    }

    public function delete(int $id): bool
    {
        $sql = "DELETE FROM cart_items WHERE id = :id";

        $stmt = $this->db->prepare($sql);
        return $stmt->execute(['id' => $id]);
    }

    public function deleteByCartId(int $cartId): bool
    {
        $sql = "DELETE FROM cart_items WHERE cart_id = :cart_id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['cart_id' => $cartId]);
    }

    /**
     * Cập nhật số lượng.
     */
    public function updateQuantity(
        int $id,
        int $cartId,
        int $quantity
    ): bool {
        $sql = "
            UPDATE cart_items
            SET
                quantity = :quantity,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = :id
                AND cart_id = :cart_id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'quantity' => $quantity,
            'id' => $id,
            'cart_id' => $cartId,
        ]);
    }

    /**
     * Thêm sản phẩm hoặc cộng dồn số lượng.
     */
    public function addOrIncrement(
        int $cartId,
        int $productId,
        int $quantity
    ): void {
        $sql = "
            INSERT INTO cart_items (
                cart_id,
                product_id,
                quantity
            )
            VALUES (
                :cart_id,
                :product_id,
                :quantity
            )
            ON DUPLICATE KEY UPDATE
                quantity = quantity + VALUES(quantity),
                updated_at = CURRENT_TIMESTAMP
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'cart_id' => $cartId,
            'product_id' => $productId,
            'quantity' => $quantity,
        ]);
    }

    /**
     * Tìm cart item theo ID và cart ID.
     * Đảm bảo người dùng không sửa item của người khác.
     */
    public function findByIdAndCartId(
        int $id,
        int $cartId
    ): ?CartItem {
        $sql = "
            SELECT *
            FROM cart_items
            WHERE id = :id
                AND cart_id = :cart_id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'id' => $id,
            'cart_id' => $cartId,
        ]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }
}