<?php

namespace App\Repositories;

use App\Entities\Cart;
use PDO;

class CartRepository extends BaseRepository
{
    private function mapToEntity(array $row): Cart
    {
        $cart = new Cart(
            userId: (int) $row['user_id'],
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );

        return $cart;
    }

    public function findById(int $id): ?Cart
    {
        $sql = "SELECT * FROM carts WHERE id = :id LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    public function findByUserId(int $userId): ?Cart
    {
        $sql = "SELECT * FROM carts WHERE user_id = :user_id LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['user_id' => $userId]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    public function create(Cart $cart): int
    {
        $sql = "
            INSERT INTO carts (user_id)
            VALUES (:user_id)
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'user_id' => $cart->userId
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function delete(int $id): bool
    {
        $sql = "DELETE FROM carts WHERE id = :id";

        $stmt = $this->db->prepare($sql);
        return $stmt->execute(['id' => $id]);
    }

    public function findOrCreate(int $userId): Cart
    {
        $cart = $this->findByUserId($userId);

        if ($cart) {
            return $cart;
        }

        $sql = "
            INSERT IGNORE INTO carts (user_id)
            VALUES (:user_id)
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['user_id' => $userId]);

        return $this->findByUserId($userId);
    }

    /**
    * Admin: Lấy danh sách giỏ hàng.
    */
    public function findAllForAdmin(
        ?string $keyword,
        ?string $status,
        int $page,
        int $limit
    ): array {
        $conditions = [];
        $params = [];

        if ($keyword !== null && $keyword !== '') {
            $conditions[] = "(
                u.full_name LIKE :full_name
                OR u.email LIKE :email
            )";

            $search = '%' . $keyword . '%';

            $params['full_name'] = $search;
            $params['email'] = $search;
        }

        $having = '';

        if ($status === 'active') {
            $having = ' HAVING COUNT(ci.id) > 0';
        } elseif ($status === 'empty') {
            $having = ' HAVING COUNT(ci.id) = 0';
        }

        $where = $conditions
            ? ' WHERE ' . implode(' AND ', $conditions)
            : '';

        // Đếm tổng số giỏ hàng sau khi áp dụng bộ lọc.
        $countSql = "
            SELECT COUNT(*) FROM (
                SELECT c.id
                FROM carts c
                INNER JOIN users u ON u.id = c.user_id
                LEFT JOIN cart_items ci ON ci.cart_id = c.id
                {$where}
                GROUP BY c.id
                {$having}
            ) AS filtered_carts
        ";

        $countStmt = $this->db->prepare($countSql);
        $countStmt->execute($params);

        $total = (int) $countStmt->fetchColumn();

        $offset = ($page - 1) * $limit;

        $sql = "
            SELECT
                c.id,
                c.user_id,
                c.created_at,
                c.updated_at,
                u.full_name,
                u.email,

                COUNT(ci.id) AS total_items,
                COALESCE(SUM(ci.quantity), 0) AS total_quantity,
                COALESCE(SUM(ci.quantity * p.price), 0) AS total_amount

            FROM carts c
            INNER JOIN users u ON u.id = c.user_id
            LEFT JOIN cart_items ci ON ci.cart_id = c.id
            LEFT JOIN products p ON p.id = ci.product_id

            {$where}

            GROUP BY
                c.id,
                c.user_id,
                c.created_at,
                c.updated_at,
                u.full_name,
                u.email

            {$having}

            ORDER BY c.updated_at DESC, c.id DESC

            LIMIT :limit OFFSET :offset
        ";

        $stmt = $this->db->prepare($sql);

        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value, PDO::PARAM_STR);
        }

        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);

        $stmt->execute();

        return [
            'items' => $stmt->fetchAll(PDO::FETCH_ASSOC),
            'pagination' => [
                'current_page' => $page,
                'per_page' => $limit,
                'total' => $total,
                'last_page' => max(1, (int) ceil($total / $limit)),
            ],
        ];
    }

    /**
     * Admin: Lấy thông tin giỏ hàng và khách hàng.
     */
    public function findDetailForAdmin(int $cartId): ?array
    {
        $sql = "
            SELECT
                c.id,
                c.user_id,
                c.created_at,
                c.updated_at,
                u.full_name,
                u.email
            FROM carts c
            INNER JOIN users u ON u.id = c.user_id
            WHERE c.id = :id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $cartId]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ?: null;
    }
}