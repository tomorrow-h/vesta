<?php

namespace App\Repositories;

use App\Entities\Category;
use App\Enums\CategoryStatus;
use PDO;

class CategoryRepository extends BaseRepository
{
    private function mapToEntity(array $row): Category
    {
        $category = new Category(
            name: $row['name'],
            slug: $row['slug'],
            parentId: $row['parent_id'] !== null
                ? (int) $row['parent_id']
                : null,
            description: $row['description'],
            sortOrder: (int) $row['sort_order'],
            status: CategoryStatus::from($row['status']),
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );

        return $category;
    }

    public function findById(int $id): ?Category
    {
        $sql = "SELECT * FROM categories WHERE id = :id LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    public function findBySlug(string $slug): ?Category
    {
        $sql = "
            SELECT *
            FROM categories
            WHERE slug = :slug
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['slug' => $slug]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * Lấy tất cả danh mục.
     *
     * @return Category[]
     */
    public function findAll(): array
    {
        $sql = "
            SELECT *
            FROM categories
            ORDER BY sort_order ASC, id ASC
        ";

        $stmt = $this->db->query($sql);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    /**
     * Lấy danh mục gốc (không có danh mục cha).
     *
     * @return Category[]
     */
    public function findRootCategories(): array
    {
        $sql = "
            SELECT *
            FROM categories
            WHERE parent_id IS NULL
            ORDER BY sort_order ASC, id ASC
        ";

        $stmt = $this->db->query($sql);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    /**
     * Lấy danh mục con trực tiếp.
     *
     * @return Category[]
     */
    public function findByParentId(int $parentId): array
    {
        $sql = "
            SELECT *
            FROM categories
            WHERE parent_id = :parent_id
            ORDER BY sort_order ASC, id ASC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['parent_id' => $parentId]);

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    /**
     * Thêm danh mục.
     */
    public function create(Category $category): int
    {
        $sql = "
            INSERT INTO categories (
                parent_id,
                name,
                slug,
                description,
                sort_order,
                status
            ) VALUES (
                :parent_id,
                :name,
                :slug,
                :description,
                :sort_order,
                :status
            )
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            'parent_id' => $category->parentId,
            'name' => $category->name,
            'slug' => $category->slug,
            'description' => $category->description,
            'sort_order' => $category->sortOrder,
            'status' => $category->status->value
        ]);

        return (int) $this->db->lastInsertId();
    }

    /**
     * Cập nhật danh mục.
     */
    public function update(Category $category): bool
    {
        if ($category->id === null) {
            return false;
        }

        $sql = "
            UPDATE categories
            SET
                parent_id = :parent_id,
                name = :name,
                slug = :slug,
                description = :description,
                sort_order = :sort_order,
                status = :status
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $category->id,
            'parent_id' => $category->parentId,
            'name' => $category->name,
            'slug' => $category->slug,
            'description' => $category->description,
            'sort_order' => $category->sortOrder,
            'status' => $category->status->value
        ]);
    }

    /**
     * Cập nhật trạng thái danh mục.
     */
    public function updateStatus(
        int $id,
        CategoryStatus $status
    ): bool {
        $sql = "
            UPDATE categories
            SET status = :status
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $id,
            'status' => $status->value
        ]);
    }

    public function delete(int $id): bool
    {
        $sql = "DELETE FROM categories WHERE id = :id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['id' => $id]);
    }

    /**
     * Kiểm tra slug đã tồn tại hay chưa.
     */
    public function existsBySlug(
        string $slug,
        ?int $excludeId = null
    ): bool {
        $sql = 'SELECT 1 FROM categories WHERE slug = :slug';

        $params = [
            'slug' => $slug
        ];

        if ($excludeId !== null) {
            $sql .= ' AND id <> :exclude_id';
            $params['exclude_id'] = $excludeId;
        }

        $sql .= ' LIMIT 1';

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);

        return (bool) $stmt->fetchColumn();
    }

    /**
     * Kiểm tra danh mục có sản phẩm hay không.
     */
    public function hasProducts(int $id): bool
    {
        $stmt = $this->db->prepare(
            'SELECT 1 FROM products WHERE category_id = :id LIMIT 1'
        );

        $stmt->execute(['id' => $id]);

        return (bool) $stmt->fetchColumn();
    }

    /**
     * Kiểm tra danh mục có danh mục con hay không.
     */
    public function hasChildren(int $id): bool
    {
        $stmt = $this->db->prepare(
            'SELECT 1 FROM categories WHERE parent_id = :id LIMIT 1'
        );

        $stmt->execute(['id' => $id]);

        return (bool) $stmt->fetchColumn();
    }

    /**
     * Lấy danh sách danh mục có tìm kiếm, lọc, sắp xếp và phân trang.
     *
     * @return array{
     *     items: Category[],
     *     total: int
     * }
     */
    public function findPaginated(
        array $filters = [],
        bool $activeOnly = false
    ): array {
        $where = [];
        $params = [];

        // Chỉ lấy danh mục active cho API công khai.
        if ($activeOnly) {
            $where[] = "status = :active_status";
            $params['active_status'] = 'active';
        } elseif (!empty($filters['status'])) {
            $where[] = "status = :status";
            $params['status'] = $filters['status'];
        }

        // Tìm kiếm theo tên hoặc slug.
        if (!empty($filters['search'])) {
            $where[] = "(name LIKE :search_name OR slug LIKE :search_slug)";

            $keyword = '%' . trim($filters['search']) . '%';

            $params['search_name'] = $keyword;
            $params['search_slug'] = $keyword;
        }

        // Lọc theo danh mục cha.
        if (array_key_exists('parent_id', $filters)) {
            if ($filters['parent_id'] === null) {
                $where[] = "parent_id IS NULL";
            } else {
                $where[] = "parent_id = :parent_id";
                $params['parent_id'] = $filters['parent_id'];
            }
        }

        $whereSql = $where
            ? 'WHERE ' . implode(' AND ', $where)
            : '';

        // Đếm tổng số kết quả theo điều kiện lọc.
        $countSql = "
            SELECT COUNT(*)
            FROM categories
            {$whereSql}
        ";

        $countStmt = $this->db->prepare($countSql);
        $countStmt->execute($params);

        $total = (int) $countStmt->fetchColumn();

        // Phân trang.
        $page = max(1, (int) ($filters['page'] ?? 1));
        $limit = max(1, min(100, (int) ($filters['limit'] ?? 10)));
        $offset = ($page - 1) * $limit;

        // Chỉ cho phép sắp xếp theo các cột an toàn.
        $allowedSortColumns = [
            'id' => 'id',
            'name' => 'name',
            'sort_order' => 'sort_order',
            'created_at' => 'created_at',
            'updated_at' => 'updated_at',
        ];

        $sortBy = $filters['sort_by'] ?? 'sort_order';

        $sortColumn = $allowedSortColumns[$sortBy] ?? 'sort_order';

        $sortOrder = strtolower($filters['sort_order'] ?? 'asc');
        $sortDirection = $sortOrder === 'desc' ? 'DESC' : 'ASC';

        $sql = "
            SELECT *
            FROM categories
            {$whereSql}
            ORDER BY {$sortColumn} {$sortDirection}, id ASC
            LIMIT :limit OFFSET :offset
        ";

        $stmt = $this->db->prepare($sql);

        foreach ($params as $key => $value) {
            $stmt->bindValue(
                ':' . $key,
                $value,
                is_int($value) ? PDO::PARAM_INT : PDO::PARAM_STR
            );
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
            'total' => $total,
        ];
    }

    public function findActive(): array
    {
        $sql = "
            SELECT *
            FROM categories
            WHERE status = 'active'
            ORDER BY sort_order ASC, id ASC
        ";

        $stmt = $this->db->query($sql);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }
}