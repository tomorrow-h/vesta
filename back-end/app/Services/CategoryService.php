<?php

namespace App\Services;

use App\Entities\Category;
use App\Enums\CategoryStatus;
use App\Repositories\CategoryRepository;
use PDOException;
use RuntimeException;

class CategoryService
{
    public function __construct(private CategoryRepository $categories)
    {
    }

    public function getPublicCategories(): array
    {
        return $this->categories->findActive();
    }

    public function getAdminCategories(): array
    {
        return $this->categories->findAll();
    }

    public function getDetail(int $id): Category
    {
        $category = $this->categories->findById($id);

        if (!$category) {
            throw new RuntimeException('Không tìm thấy danh mục.', 404);
        }

        return $category;
    }

    public function create(array $data): int
    {
        $name = trim((string) ($data['name'] ?? ''));
        if ($name === '') {
            throw new RuntimeException('Vui lòng nhập tên danh mục.', 422);
        }

        $slug = trim((string) ($data['slug'] ?? ''));
        $slug = $slug !== '' ? $slug : $this->generateSlug($name);
        $this->validateSlug($slug);

        if ($this->categories->existsBySlug($slug)) {
            throw new RuntimeException('Slug danh mục đã tồn tại.', 409);
        }

        $parentId = $this->parseParentId($data['parent_id'] ?? null);
        $this->validateParent($parentId);

        $sortOrder = $this->parseSortOrder($data['sort_order'] ?? 0);
        $status = $this->parseStatus($data['status'] ?? 'active');

        $category = new Category(
            name: $name,
            slug: $slug,
            parentId: $parentId,
            description: $this->nullableString($data['description'] ?? null),
            sortOrder: $sortOrder,
            status: $status
        );

        try {
            return $this->categories->create($category);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                throw new RuntimeException('Slug danh mục đã tồn tại.', 409);
            }
            throw $e;
        }
    }

    public function update(int $id, array $data): void
    {
        $category = $this->categories->findById($id);
        if (!$category) {
            throw new RuntimeException('Không tìm thấy danh mục.', 404);
        }

        $name = array_key_exists('name', $data)
            ? trim((string) $data['name'])
            : $category->name;

        if ($name === '') {
            throw new RuntimeException('Tên danh mục không được để trống.', 422);
        }

        $slug = array_key_exists('slug', $data)
            ? trim((string) $data['slug'])
            : $category->slug;
        $slug = $slug !== '' ? $slug : $this->generateSlug($name);
        $this->validateSlug($slug);

        if ($this->categories->existsBySlug($slug, $id)) {
            throw new RuntimeException('Slug danh mục đã tồn tại.', 409);
        }

        $parentId = array_key_exists('parent_id', $data)
            ? $this->parseParentId($data['parent_id'])
            : $category->parentId;
        $this->validateParent($parentId, $id);

        $category->name = $name;
        $category->slug = $slug;

        if (array_key_exists('description', $data)) {
            $category->description = $this->nullableString($data['description']);
        }
        if (array_key_exists('sort_order', $data)) {
            $category->sortOrder = $this->parseSortOrder($data['sort_order']);
        }
        if (array_key_exists('status', $data)) {
            $category->status = $this->parseStatus($data['status']);
        }

        $category->parentId = $parentId;

        try {
            $this->categories->update($category);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                throw new RuntimeException('Slug danh mục đã tồn tại.', 409);
            }
            throw $e;
        }
    }

    public function delete(int $id): void
    {
        if (!$this->categories->findById($id)) {
            throw new RuntimeException('Không tìm thấy danh mục.', 404);
        }

        if ($this->categories->hasProducts($id)) {
            throw new RuntimeException(
                'Không thể xóa danh mục đang được sản phẩm sử dụng. Hãy chuyển sản phẩm sang danh mục khác trước.',
                409
            );
        }

        if ($this->categories->hasChildren($id)) {
            throw new RuntimeException(
                'Không thể xóa danh mục đang có danh mục con. Hãy chuyển hoặc xóa danh mục con trước.',
                409
            );
        }

        $this->categories->delete($id);
    }

    public function getPublicCategoriesPaginated(array $filters): array
    {
        return $this->getCategoriesPaginated($filters, true);
    }

    public function getAdminCategoriesPaginated(array $filters): array
    {
        return $this->getCategoriesPaginated($filters, false);
    }

    private function getCategoriesPaginated(
        array $filters,
        bool $activeOnly
    ): array {
        // Kiểm tra trạng thái.
        if (isset($filters['status'])) {
            $status = CategoryStatus::tryFrom(
                strtolower(trim((string) $filters['status']))
            );

            if (!$status) {
                throw new RuntimeException(
                    'Trạng thái phải là active hoặc inactive.',
                    422
                );
            }

            $filters['status'] = $status->value;
        }

        // Chuẩn hóa từ khóa.
        $filters['search'] = trim((string) ($filters['search'] ?? ''));

        // Kiểm tra page.
        $page = filter_var(
            $filters['page'] ?? 1,
            FILTER_VALIDATE_INT
        );

        if ($page === false || $page < 1) {
            throw new RuntimeException('Page phải là số nguyên lớn hơn 0.', 422);
        }

        // Kiểm tra limit.
        $limit = filter_var(
            $filters['limit'] ?? 10,
            FILTER_VALIDATE_INT
        );

        if ($limit === false || $limit < 1 || $limit > 100) {
            throw new RuntimeException(
                'Limit phải nằm trong khoảng từ 1 đến 100.',
                422
            );
        }

        $filters['page'] = $page;
        $filters['limit'] = $limit;

        // Kiểm tra parent_id.
        if (array_key_exists('parent_id', $filters)) {
            if ($filters['parent_id'] === '') {
                $filters['parent_id'] = null;
            } elseif ($filters['parent_id'] !== null) {
                $parentId = filter_var(
                    $filters['parent_id'],
                    FILTER_VALIDATE_INT
                );

                if ($parentId === false || $parentId <= 0) {
                    throw new RuntimeException(
                        'parent_id phải là số nguyên lớn hơn 0 hoặc null.',
                        422
                    );
                }

                $filters['parent_id'] = $parentId;
            }
        }

        // Kiểm tra sort_by.
        $allowedSortColumns = [
            'id',
            'name',
            'sort_order',
            'created_at',
            'updated_at',
        ];

        $sortBy = $filters['sort_by'] ?? 'sort_order';

        if (!in_array($sortBy, $allowedSortColumns, true)) {
            throw new RuntimeException('Trường sắp xếp không hợp lệ.', 422);
        }

        // Kiểm tra sort_order.
        $sortOrder = strtolower(
            trim((string) ($filters['sort_order'] ?? 'asc'))
        );

        if (!in_array($sortOrder, ['asc', 'desc'], true)) {
            throw new RuntimeException(
                'sort_order chỉ được là asc hoặc desc.',
                422
            );
        }

        $filters['sort_by'] = $sortBy;
        $filters['sort_order'] = $sortOrder;

        $result = $this->categories->findPaginated(
            $filters,
            $activeOnly
        );

        $totalPages = (int) ceil(
            $result['total'] / $filters['limit']
        );

        return [
            'items' => $result['items'],
            'pagination' => [
                'currentPage' => $filters['page'],
                'perPage' => $filters['limit'],
                'totalItems' => $result['total'],
                'totalPages' => $totalPages,
                'hasPreviousPage' => $filters['page'] > 1,
                'hasNextPage' => $filters['page'] < $totalPages,
            ],
        ];
    }

    private function validateParent(?int $parentId, ?int $currentId = null): void
    {
        if ($parentId === null) {
            return;
        }

        if ($parentId <= 0 || !$this->categories->findById($parentId)) {
            throw new RuntimeException('Danh mục cha không tồn tại.', 422);
        }

        if ($currentId !== null && $parentId === $currentId) {
            throw new RuntimeException('Danh mục không thể là danh mục cha của chính nó.', 422);
        }

        // Không cho phép đưa danh mục vào một nhánh con của chính nó.
        $cursor = $parentId;
        $visited = [];
        while ($cursor !== null && !isset($visited[$cursor])) {
            if ($currentId !== null && $cursor === $currentId) {
                throw new RuntimeException('Không thể tạo cấu trúc danh mục vòng lặp.', 422);
            }
            $visited[$cursor] = true;
            $parent = $this->categories->findById($cursor);
            $cursor = $parent?->parentId;
        }
    }

    private function parseParentId(mixed $value): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }

        $id = filter_var($value, FILTER_VALIDATE_INT);
        if ($id === false || $id <= 0) {
            throw new RuntimeException('ID danh mục cha không hợp lệ.', 422);
        }

        return (int) $id;
    }

    private function parseSortOrder(mixed $value): int
    {
        $number = filter_var($value, FILTER_VALIDATE_INT);
        if ($number === false || $number < 0) {
            throw new RuntimeException('Thứ tự hiển thị phải là số nguyên không âm.', 422);
        }

        return (int) $number;
    }

    private function parseStatus(mixed $value): CategoryStatus
    {
        $status = CategoryStatus::tryFrom((string) $value);
        if (!$status) {
            throw new RuntimeException('Trạng thái danh mục phải là active hoặc inactive.', 422);
        }

        return $status;
    }

    private function validateSlug(string $slug): void
    {
        if (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug)) {
            throw new RuntimeException(
                'Slug không hợp lệ. Chỉ sử dụng chữ thường, số và dấu gạch ngang.',
                422
            );
        }
    }

    private function generateSlug(string $value): string
    {
        $value = mb_strtolower(trim($value), 'UTF-8');
        $value = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $value);
        $value = preg_replace('/[^a-z0-9]+/', '-', (string) $value);
        $value = trim((string) $value, '-');

        return $value !== '' ? $value : 'category-' . bin2hex(random_bytes(4));
    }

    private function nullableString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $value = trim((string) $value);
        return $value === '' ? null : $value;
    }
}