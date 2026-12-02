<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\CartRepository;
use App\Repositories\CartItemRepository;
use PDO;
use RuntimeException;

class CartService
{
    public function __construct(
        private PDO $db,
        private CartRepository $cartRepository,
        private CartItemRepository $cartItemRepository
    ) {}

    /**
     * Lấy giỏ hàng của người dùng.
     */
    public function getCart(int $userId): array
    {
        $cart = $this->cartRepository->findOrCreate($userId);

        $items = $this->cartItemRepository->findByCartId(
            $cart->id
        );

        $totalItems = 0;
        $totalAmount = 0;
        $formattedItems = [];

        foreach ($items as $item) {
            $price = (float) $item['product_price'];
            $quantity = (int) $item['quantity'];
            $subtotal = $price * $quantity;

            $totalItems += $quantity;
            $totalAmount += $subtotal;

            $formattedItems[] = [
                'id' => (int) $item['id'],
                'productId' => (int) $item['product_id'],
                'name' => $item['product_name'],
                'slug' => $item['product_slug'],
                'price' => $price,
                'thumbnailImage' => $item['thumbnail_image'],
                'quantity' => $quantity,
                'stockQuantity' => (int) $item['stock_quantity'],
                'subtotal' => $subtotal,
            ];
        }

        return [
            'cartId' => $cart->id,
            'items' => $formattedItems,
            'totalItems' => $totalItems,
            'totalAmount' => $totalAmount,
        ];
    }

    /**
     * Thêm sản phẩm vào giỏ hàng.
     */
    public function addItem(
        int $userId,
        int $productId,
        int $quantity = 1
    ): array {
        $this->validateQuantity($quantity);

        $cart = $this->cartRepository->findOrCreate($userId);

        $this->db->beginTransaction();

        try {
            $product = $this->findAvailableProduct($productId);

            $existingItem = $this->cartItemRepository
                ->findByCartAndProduct($cart->id, $productId);

            $currentQuantity = $existingItem
                ? $existingItem->quantity
                : 0;

            $newQuantity = $currentQuantity + $quantity;

            $this->validateStock(
                $newQuantity,
                (int) $product['stock_quantity']
            );

            $this->cartItemRepository->addOrIncrement(
                $cart->id,
                $productId,
                $quantity
            );

            $this->db->commit();

            return $this->getCart($userId);
        } catch (\Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }

            throw $e;
        }
    }

    /**
     * Cập nhật số lượng sản phẩm.
     */
    public function updateItem(
        int $userId,
        int $itemId,
        int $quantity
    ): array {
        $this->validateQuantity($quantity);

        $cart = $this->cartRepository->findByUserId($userId);

        if (!$cart) {
            throw new RuntimeException(
                'Không tìm thấy giỏ hàng.',
                404
            );
        }

        $item = $this->cartItemRepository->findByIdAndCartId(
            $itemId,
            $cart->id
        );

        if (!$item) {
            throw new RuntimeException(
                'Không tìm thấy sản phẩm trong giỏ hàng.',
                404
            );
        }

        $this->db->beginTransaction();

        try {
            $product = $this->findAvailableProduct(
                $item->productId
            );

            $this->validateStock(
                $quantity,
                (int) $product['stock_quantity']
            );

            $this->cartItemRepository->updateQuantity(
                $itemId,
                $cart->id,
                $quantity
            );

            $this->db->commit();

            return $this->getCart($userId);
        } catch (\Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }

            throw $e;
        }
    }

    /**
     * Xóa một sản phẩm khỏi giỏ hàng.
     */
    public function removeItem(
        int $userId,
        int $itemId
    ): array {
        $cart = $this->cartRepository->findByUserId($userId);

        if (!$cart) {
            throw new RuntimeException(
                'Không tìm thấy giỏ hàng.',
                404
            );
        }

        $item = $this->cartItemRepository->findByIdAndCartId(
            $itemId,
            $cart->id
        );

        if (!$item) {
            throw new RuntimeException(
                'Không tìm thấy sản phẩm trong giỏ hàng.',
                404
            );
        }

        $this->cartItemRepository->delete(
            $itemId,
            $cart->id
        );

        return $this->getCart($userId);
    }

    /**
     * Xóa toàn bộ giỏ hàng.
     */
    public function clearCart(int $userId): array
    {
        $cart = $this->cartRepository->findByUserId($userId);

        if (!$cart) {
            return [
                'cartId' => null,
                'items' => [],
                'totalItems' => 0,
                'totalAmount' => 0,
            ];
        }

        $this->cartItemRepository->deleteByCartId($cart->id);

        return [
            'cartId' => $cart->id,
            'items' => [],
            'totalItems' => 0,
            'totalAmount' => 0,
        ];
    }

    /**
     * Lấy sản phẩm hợp lệ và đang được bán.
     */
    private function findAvailableProduct(int $productId): array
    {
        $sql = "
            SELECT
                id,
                name,
                price,
                stock_quantity,
                status
            FROM products
            WHERE id = :id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $productId]);

        $product = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$product) {
            throw new RuntimeException(
                'Sản phẩm không tồn tại.',
                404
            );
        }

        if (strtolower((string) $product['status']) !== 'published') {
            throw new RuntimeException(
                'Sản phẩm hiện không được phép bán.',
                422
            );
        }

        return $product;
    }

    private function validateQuantity(int $quantity): void
    {
        if ($quantity < 1) {
            throw new RuntimeException(
                'Số lượng sản phẩm phải lớn hơn 0.',
                422
            );
        }
    }

    private function validateStock(
        int $quantity,
        int $stock
    ): void {
        if ($stock <= 0 || $quantity > $stock) {
            throw new RuntimeException(
                'Số lượng sản phẩm trong kho không đủ.',
                422
            );
        }
    }

    /**
     * Admin: Danh sách giỏ hàng.
     */
    public function getAdminCarts(array $filters = []): array
    {
        $keyword = trim((string) ($filters['search'] ?? ''));

        $status = $filters['status'] ?? null;

        if ($status !== null && $status !== '') {
            if (!in_array($status, ['active', 'empty'], true)) {
                throw new RuntimeException(
                    'Trạng thái giỏ hàng không hợp lệ.',
                    422
                );
            }
        } else {
            $status = null;
        }

        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = (int) ($filters['limit'] ?? 10);

        if ($limit < 1) {
            $limit = 10;
        }

        $limit = min($limit, 100);

        $result = $this->cartRepository->findAllForAdmin(
            $keyword !== '' ? $keyword : null,
            $status,
            $page,
            $limit
        );

        $items = [];

        foreach ($result['items'] as $row) {
            $items[] = [
                'id' => (int) $row['id'],
                'userId' => (int) $row['user_id'],
                'customerName' => $row['full_name'],
                'customerEmail' => $row['email'],
                'totalItems' => (int) $row['total_items'],
                'totalQuantity' => (int) $row['total_quantity'],
                'totalAmount' => (float) $row['total_amount'],
                'status' => (int) $row['total_items'] > 0
                    ? 'active'
                    : 'empty',
                'createdAt' => $row['created_at'],
                'updatedAt' => $row['updated_at'],
            ];
        }

        return [
            'items' => $items,
            'pagination' => $result['pagination'],
        ];
    }

    /**
     * Admin: Chi tiết giỏ hàng.
     */
    public function getAdminCartDetail(int $cartId): array
    {
        if ($cartId <= 0) {
            throw new RuntimeException(
                'ID giỏ hàng không hợp lệ.',
                422
            );
        }

        $cart = $this->cartRepository->findDetailForAdmin($cartId);

        if (!$cart) {
            throw new RuntimeException(
                'Không tìm thấy giỏ hàng.',
                404
            );
        }

        $items = $this->cartItemRepository->findByCartId($cartId);

        $formattedItems = [];
        $totalQuantity = 0;
        $totalAmount = 0;

        foreach ($items as $item) {
            $price = (float) $item['product_price'];
            $quantity = (int) $item['quantity'];
            $subtotal = $price * $quantity;

            $totalQuantity += $quantity;
            $totalAmount += $subtotal;

            $formattedItems[] = [
                'id' => (int) $item['id'],
                'productId' => (int) $item['product_id'],
                'productName' => $item['product_name'],
                'productSlug' => $item['product_slug'],
                'price' => $price,
                'quantity' => $quantity,
                'stockQuantity' => (int) $item['stock_quantity'],
                'thumbnailImage' => $item['thumbnail_image'],
                'subtotal' => $subtotal,
            ];
        }

        return [
            'id' => (int) $cart['id'],
            'userId' => (int) $cart['user_id'],
            'customerName' => $cart['full_name'],
            'customerEmail' => $cart['email'],
            'items' => $formattedItems,
            'totalItems' => count($formattedItems),
            'totalQuantity' => $totalQuantity,
            'totalAmount' => $totalAmount,
            'createdAt' => $cart['created_at'],
            'updatedAt' => $cart['updated_at'],
        ];
    }

    /**
     * Admin: Xóa giỏ hàng.
     */
    public function deleteAdminCart(int $cartId): void
    {
        if ($cartId <= 0) {
            throw new RuntimeException(
                'ID giỏ hàng không hợp lệ.',
                422
            );
        }

        $cart = $this->cartRepository->findById($cartId);

        if (!$cart) {
            throw new RuntimeException(
                'Không tìm thấy giỏ hàng.',
                404
            );
        }

        $this->db->beginTransaction();

        try {
            $this->cartItemRepository->deleteByCartId($cartId);
            $this->cartRepository->delete($cartId);

            $this->db->commit();
        } catch (\Throwable $e) {
            if ($this->db->inTransaction()) {
                $this->db->rollBack();
            }

            throw $e;
        }
    }
}