<?php

namespace App\Repositories;

use App\Entities\Product;
use App\Enums\ProductStatus;
use PDO;

class ProductRepository extends BaseRepository
{
    /**
     * Chuyển dữ liệu MySQL thành Product Entity.
     */
    private function mapToEntity(array $row): Product
    {
        $product = new Product(
            categoryId: $row['category_id'] !== null
                ? (int) $row['category_id']
                : null,
            name: $row['name'],
            slug: $row['slug'],
            sku: $row['sku'],
            shortDescription: $row['short_description'],
            description: $row['description'],
            price: (string) $row['price'],
            stockQuantity: (int) $row['stock_quantity'],
            thumbnailImage: $row['thumbnail_image'],
            thumbnailPublicId: $row['thumbnail_public_id'] ?? null,
            status: ProductStatus::from($row['status']),
            createdBy: $row['created_by'] !== null
                ? (int) $row['created_by']
                : null,
            updatedBy: $row['updated_by'] !== null
                ? (int) $row['updated_by']
                : null,
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );

        return $product;
    }

    /**
     * Tìm Product theo ID.
     */
    public function findById(int $id): ?Product
    {
        $sql = "
            SELECT *
            FROM products
            WHERE id = :id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * Tìm Product theo slug.
     */
    public function findBySlug(string $slug): ?Product
    {
        $sql = "
            SELECT *
            FROM products
            WHERE slug = :slug
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['slug' => $slug]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * Tìm Product theo SKU.
     */
    public function findBySku(string $sku): ?Product
    {
        $sql = "
            SELECT *
            FROM products
            WHERE sku = :sku
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['sku' => $sku]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * Lấy danh sách sản phẩm có tìm kiếm, lọc, sắp xếp và phân trang.
     *
     * @return array{
     *     products: Product[],
     *     pagination: array{
     *         current_page: int,
     *         per_page: int,
     *         total: int,
     *         total_pages: int,
     *         has_next_page: bool,
     *         has_previous_page: bool
     *     }
     * }
     */
    public function findAll(
        array $filters = [],
        int $page = 1,
        int $limit = 10,
        bool $publicOnly = false
    ): array {
        $page = max(1, $page);
        $limit = min(100, max(1, $limit));

        $where = [];
        $params = [];

        // API công khai chỉ hiển thị sản phẩm đã xuất bản.
        if ($publicOnly) {
            $where[] = 'status = :public_status';
            $params['public_status'] = ProductStatus::PUBLISHED->value;
        } elseif (!empty($filters['status'])) {
            $allowedStatuses = array_map(
                fn(ProductStatus $status) => $status->value,
                ProductStatus::cases()
            );

            $status = strtolower(trim((string) $filters['status']));

            if (in_array($status, $allowedStatuses, true)) {
                $where[] = 'status = :status';
                $params['status'] = $status;
            }
        }

        // Tìm kiếm theo tên, SKU, mô tả ngắn và mô tả chi tiết.
        $keyword = trim((string) ($filters['keyword'] ?? ''));

        if ($keyword !== '') {
            $where[] = '(
                name LIKE :keyword_name
                OR sku LIKE :keyword_sku
                OR short_description LIKE :keyword_short_description
                OR description LIKE :keyword_description
            )';

            $searchValue = '%' . $keyword . '%';

            $params['keyword_name'] = $searchValue;
            $params['keyword_sku'] = $searchValue;
            $params['keyword_short_description'] = $searchValue;
            $params['keyword_description'] = $searchValue;
        }

        // Lọc theo danh mục.
        $categoryId = $filters['categoryId'] ?? null;

        if ($categoryId !== null && $categoryId !== '') {
            if (filter_var($categoryId, FILTER_VALIDATE_INT) !== false
                && (int) $categoryId > 0
            ) {
                $where[] = 'category_id = :category_id';
                $params['category_id'] = (int) $categoryId;
            }
        }

        // Apply catalog filters before counting and slicing pages.
        foreach (['minPrice' => '>=', 'maxPrice' => '<='] as $key => $operator) {
            $price = $filters[$key] ?? '';
            if ($price !== '') {
                if (!is_scalar($price) || !is_numeric($price) || !is_finite((float) $price) || (float) $price < 0) {
                    throw new \RuntimeException('Khoảng giá không hợp lệ.', 422);
                }
                $where[] = "price {$operator} :{$key}";
                $params[$key] = (string) $price;
            }
        }
        if (($filters['stock'] ?? 'all') === 'available') $where[] = 'stock_quantity > 0';
        elseif (($filters['stock'] ?? 'all') === 'out') $where[] = 'stock_quantity = 0';

        $whereSql = $where
            ? 'WHERE ' . implode(' AND ', $where)
            : '';

        // Chỉ cho phép sắp xếp theo các cột được khai báo.
        $allowedSortColumns = [
            'created_at' => 'created_at',
            'updated_at' => 'updated_at',
            'name' => 'name',
            'price' => 'price',
            'stock_quantity' => 'stock_quantity',
        ];

        $sortBy = (string) ($filters['sortBy'] ?? 'created_at');
        $sortColumn = $allowedSortColumns[$sortBy] ?? 'created_at';

        $sortOrder = strtolower(
            (string) ($filters['sortOrder'] ?? 'desc')
        );

        $sortDirection = $sortOrder === 'asc' ? 'ASC' : 'DESC';

        // Đếm tổng số sản phẩm thỏa điều kiện lọc.
        $countSql = "
            SELECT COUNT(*)
            FROM products
            {$whereSql}
        ";

        $countStmt = $this->db->prepare($countSql);
        $countStmt->execute($params);

        $total = (int) $countStmt->fetchColumn();

        // Tính thông tin phân trang.
        $totalPages = (int) ceil($total / $limit);
        if ($publicOnly) $page = min($page, max(1, $totalPages));
        $offset = ($page - 1) * $limit;

        // Lấy danh sách sản phẩm của trang hiện tại.
        $sql = "
            SELECT *
            FROM products
            {$whereSql}
            ORDER BY {$sortColumn} {$sortDirection}, id DESC
            LIMIT {$limit} OFFSET {$offset}
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $products = array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );

        return [
            'products' => $products,
            'pagination' => [
                'current_page' => $page,
                'per_page' => $limit,
                'total' => $total,
                'total_pages' => $totalPages,
                'has_next_page' => $page < $totalPages,
                'has_previous_page' => $page > 1 && $total > 0,
            ],
        ];
    }

    /**
     * Lấy Product theo danh mục.
     *
     * @return Product[]
     */
    public function publicCategoryCounts(): array
    {
        $query = $this->db->prepare('SELECT category_id AS categoryId, COUNT(*) AS total
            FROM products WHERE status=:status GROUP BY category_id');
        $query->execute(['status' => ProductStatus::PUBLISHED->value]);
        return $query->fetchAll(PDO::FETCH_ASSOC);
    }

    public function findByCategoryId(int $categoryId): array
    {
        $sql = "
            SELECT *
            FROM products
            WHERE category_id = :category_id
            ORDER BY created_at DESC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['category_id' => $categoryId]);

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    /**
     * Thêm Product mới.
     */
    public function create(Product $product): int
    {
        $sql = "
            INSERT INTO products (
                category_id,
                name,
                slug,
                sku,
                short_description,
                description,
                price,
                stock_quantity,
                thumbnail_image,
                thumbnail_public_id,
                status,
                created_by,
                updated_by
            ) VALUES (
                :category_id,
                :name,
                :slug,
                :sku,
                :short_description,
                :description,
                :price,
                :stock_quantity,
                :thumbnail_image,
                :thumbnail_public_id,
                :status,
                :created_by,
                :updated_by
            )
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            'category_id' => $product->categoryId,
            'name' => $product->name,
            'slug' => $product->slug,
            'sku' => $product->sku,
            'short_description' => $product->shortDescription,
            'description' => $product->description,
            'price' => $product->price,
            'stock_quantity' => $product->stockQuantity,
            'thumbnail_image' => $product->thumbnailImage,
            'thumbnail_public_id' => $product->thumbnailPublicId,
            'status' => $product->status->value,
            'created_by' => $product->createdBy,
            'updated_by' => $product->updatedBy
        ]);

        return (int) $this->db->lastInsertId();
    }

    /**
     * Cập nhật Product.
     */
    public function update(Product $product): bool
    {
        if ($product->id === null) {
            return false;
        }

        $sql = "
            UPDATE products
            SET
                category_id = :category_id,
                name = :name,
                slug = :slug,
                sku = :sku,
                short_description = :short_description,
                description = :description,
                price = :price,
                stock_quantity = :stock_quantity,
                thumbnail_image = :thumbnail_image,
                thumbnail_public_id = :thumbnail_public_id,
                status = :status,
                updated_by = :updated_by
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $product->id,
            'category_id' => $product->categoryId,
            'name' => $product->name,
            'slug' => $product->slug,
            'sku' => $product->sku,
            'short_description' => $product->shortDescription,
            'description' => $product->description,
            'price' => $product->price,
            'stock_quantity' => $product->stockQuantity,
            'thumbnail_image' => $product->thumbnailImage,
            'thumbnail_public_id' => $product->thumbnailPublicId,
            'status' => $product->status->value,
            'updated_by' => $product->updatedBy
        ]);
    }

    /**
     * Xóa Product.
     */
    public function delete(int $id): bool
    {
        $sql = "DELETE FROM products WHERE id = :id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['id' => $id]);
    }

    public function updateThumbnail(
        int $id,
        string $url,
        ?string $publicId
    ): bool {
        $sql = "
            UPDATE products
            SET
                thumbnail_image = :url,
                thumbnail_public_id = :public_id,
                updated_at = NOW()
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'url' => $url,
            'public_id' => $publicId,
            'id' => $id,
        ]);
    }

    public function existsBySlug(string $slug, ?int $excludeId = null): bool
    {
        $sql = 'SELECT COUNT(*) FROM products WHERE slug = :slug';
        $params = ['slug' => $slug];

        if ($excludeId !== null) {
            $sql .= ' AND id != :exclude_id';
            $params['exclude_id'] = $excludeId;
        }

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        return (int) $stmt->fetchColumn() > 0;
    }

    public function existsBySku(string $sku, ?int $excludeId = null): bool
    {
        $sql = 'SELECT COUNT(*) FROM products WHERE sku = :sku';
        $params = ['sku' => $sku];

        if ($excludeId !== null) {
            $sql .= ' AND id != :exclude_id';
            $params['exclude_id'] = $excludeId;
        }

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        return (int) $stmt->fetchColumn() > 0;
    }

    public function decreaseStock(int $productId, int $quantity): bool
    {
        $sql = "
            UPDATE products
            SET
                stock_quantity = stock_quantity - :quantity,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = :id
            AND stock_quantity >= :check_quantity
            AND status = :status
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            'quantity' => $quantity,
            'id' => $productId,
            'check_quantity' => $quantity,
            'status' => ProductStatus::PUBLISHED->value,
        ]);

        return $stmt->rowCount() > 0;
    }

    public function increaseStock(int $productId, int $quantity): bool
    {
        $sql = "
            UPDATE products
            SET
                stock_quantity = stock_quantity + :quantity,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'quantity' => $quantity,
            'id' => $productId,
        ]);
    }
}
