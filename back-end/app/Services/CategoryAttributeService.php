<?php

namespace App\Services;

use App\Entities\CategoryAttribute;
use App\Entities\ProductAttributeValue;
use App\Repositories\CategoryAttributeRepository;
use App\Repositories\CategoryRepository;
use App\Repositories\ProductAttributeValueRepository;
use RuntimeException;

class CategoryAttributeService
{
    private const DATA_TYPES = ['text', 'number', 'select', 'boolean'];

    public function __construct(
        private CategoryAttributeRepository $attributes,
        private ProductAttributeValueRepository $values,
        private CategoryRepository $categories
    ) {
    }

    public function getByCategory(int $categoryId, bool $publicOnly = false): array
    {
        $category = $this->categories->findById($categoryId);

        if (!$category) {
            throw new RuntimeException('Không tìm thấy danh mục.', 404);
        }

        if ($publicOnly && $category->status->value !== 'active') {
            throw new RuntimeException('Không tìm thấy danh mục.', 404);
        }

        return $this->attributes->findByCategoryId($categoryId);
    }

    public function getDetail(int $id): CategoryAttribute
    {
        $attribute = $this->attributes->findById($id);

        if (!$attribute) {
            throw new RuntimeException('Không tìm thấy thông số.', 404);
        }

        return $attribute;
    }

    public function create(int $categoryId, array $data): int
    {
        if (!$this->categories->findById($categoryId)) {
            throw new RuntimeException('Không tìm thấy danh mục.', 404);
        }

        $attribute = $this->buildAttribute($categoryId, $data);

        if ($this->attributes->existsCode($categoryId, $attribute->code)) {
            throw new RuntimeException(
                'Mã thông số đã tồn tại trong danh mục này.',
                409
            );
        }

        return $this->attributes->create($attribute);
    }

    public function update(int $id, array $data): void
    {
        $current = $this->getDetail($id);

        $merged = [
            'name' => $data['name'] ?? $current->name,
            'code' => $data['code'] ?? $current->code,
            'data_type' => $data['data_type'] ?? $current->dataType,
            'unit' => array_key_exists('unit', $data) ? $data['unit'] : $current->unit,
            'options' => array_key_exists('options', $data) ? $data['options'] : $current->options,
            'is_required' => $data['is_required'] ?? $current->isRequired,
            'sort_order' => $data['sort_order'] ?? $current->sortOrder,
        ];

        $updated = $this->buildAttribute($current->categoryId, $merged);
        $updated->id = $id;

        if ($this->attributes->existsCode(
            $current->categoryId,
            $updated->code,
            $id
        )) {
            throw new RuntimeException(
                'Mã thông số đã tồn tại trong danh mục này.',
                409
            );
        }

        if (
            $updated->dataType !== $current->dataType
            && $this->attributes->hasProductValues($id)
        ) {
            throw new RuntimeException(
                'Không thể đổi kiểu dữ liệu vì thông số đã được sản phẩm sử dụng. Hãy tạo thông số mới hoặc xử lý dữ liệu cũ trước.',
                409
            );
        }

        $this->attributes->update($updated);
    }

    public function delete(int $id): void
    {
        $this->getDetail($id);
        // FK ON DELETE CASCADE sẽ xóa các giá trị của thông số này.
        $this->attributes->delete($id);
    }

    /**
     * Lấy thông số của sản phẩm cho API detail.
     */
    public function getProductSpecifications(int $productId): array
    {
        return $this->values->findByProductId($productId);
    }

    /**
     * Đồng bộ toàn bộ thông số sản phẩm.
     *
     * $specifications là danh sách:
     * [
     *   ['attribute_id' => 1, 'value' => 'Gỗ sồi']
     * ]
     *
     * Phải được gọi trong transaction của ProductService.
     */
    public function syncProductSpecifications(
        int $productId,
        ?int $categoryId,
        mixed $specifications
    ): void {
        if (!is_array($specifications)) {
            throw new RuntimeException(
                'specifications phải là một mảng.',
                422
            );
        }

        if ($categoryId === null) {
            if ($specifications !== []) {
                throw new RuntimeException(
                    'Sản phẩm phải có danh mục để khai báo thông số.',
                    422
                );
            }

            $this->values->replaceForProduct($productId, []);
            return;
        }

        $definitions = $this->attributes->findByCategoryId($categoryId);
        $definitionsById = [];

        foreach ($definitions as $definition) {
            $definitionsById[$definition->id] = $definition;
        }

        $normalized = [];
        $seen = [];

        foreach ($specifications as $item) {
            if (!is_array($item)) {
                throw new RuntimeException(
                    'Mỗi thông số phải là object gồm attribute_id và value.',
                    422
                );
            }

            $attributeId = filter_var(
                $item['attribute_id'] ?? null,
                FILTER_VALIDATE_INT
            );

            if ($attributeId === false || $attributeId <= 0) {
                throw new RuntimeException('attribute_id không hợp lệ.', 422);
            }

            if (isset($seen[$attributeId])) {
                throw new RuntimeException(
                    'Không được gửi trùng thông số.',
                    422
                );
            }
            $seen[$attributeId] = true;

            $definition = $definitionsById[$attributeId] ?? null;
            if (!$definition) {
                throw new RuntimeException(
                    'Thông số không thuộc danh mục của sản phẩm.',
                    422
                );
            }

            $value = $this->normalizeValue(
                $definition,
                $item['value'] ?? null
            );

            if ($definition->isRequired && ($value === null || $value === '')) {
                throw new RuntimeException(
                    'Thông số "' . $definition->name . '" là bắt buộc.',
                    422
                );
            }

            $normalized[] = new ProductAttributeValue(
                productId: $productId,
                attributeId: (int) $attributeId,
                value: $value
            );
        }

        foreach ($definitions as $definition) {
            if ($definition->isRequired && !isset($seen[$definition->id])) {
                throw new RuntimeException(
                    'Vui lòng nhập thông số bắt buộc: ' . $definition->name . '.',
                    422
                );
            }
        }

        $this->values->replaceForProduct($productId, $normalized);
    }

    private function normalizeValue(
        CategoryAttribute $attribute,
        mixed $rawValue
    ): ?string {
        if ($rawValue === null) {
            return null;
        }

        if (is_array($rawValue) || is_object($rawValue)) {
            throw new RuntimeException(
                'Giá trị "' . $attribute->name . '" không hợp lệ.',
                422
            );
        }

        if ($attribute->dataType === 'boolean') {
            if (is_bool($rawValue)) {
                return $rawValue ? '1' : '0';
            }

            $value = strtolower(trim((string) $rawValue));
            if (in_array($value, ['1', 'true', 'yes'], true)) {
                return '1';
            }
            if (in_array($value, ['0', 'false', 'no'], true)) {
                return '0';
            }

            throw new RuntimeException(
                'Thông số "' . $attribute->name . '" chỉ nhận true/false.',
                422
            );
        }

        $value = trim((string) $rawValue);

        if ($value === '') {
            return null;
        }

        if ($attribute->dataType === 'number' && !is_numeric($value)) {
            throw new RuntimeException(
                'Thông số "' . $attribute->name . '" phải là số.',
                422
            );
        }

        if (
            $attribute->dataType === 'select'
            && !in_array($value, $attribute->options ?? [], true)
        ) {
            throw new RuntimeException(
                'Giá trị của thông số "' . $attribute->name . '" không nằm trong danh sách lựa chọn.',
                422
            );
        }

        return $value;
    }

    private function buildAttribute(int $categoryId, array $data): CategoryAttribute
    {
        $name = trim((string) ($data['name'] ?? ''));
        if ($name === '') {
            throw new RuntimeException('Vui lòng nhập tên thông số.', 422);
        }

        $code = strtolower(trim((string) ($data['code'] ?? '')));
        if (!preg_match('/^[a-z][a-z0-9_]*$/', $code)) {
            throw new RuntimeException(
                'Mã thông số chỉ gồm chữ thường, số và dấu gạch dưới; phải bắt đầu bằng chữ cái.',
                422
            );
        }

        $dataType = strtolower(trim((string) ($data['data_type'] ?? 'text')));
        if (!in_array($dataType, self::DATA_TYPES, true)) {
            throw new RuntimeException('Kiểu dữ liệu thông số không hợp lệ.', 422);
        }

        $unit = $data['unit'] ?? null;
        if ($unit !== null) {
            $unit = trim((string) $unit);
            $unit = $unit === '' ? null : $unit;
        }

        $options = $data['options'] ?? null;
        if (is_string($options) && $options !== '') {
            try {
                $options = json_decode($options, true, 512, JSON_THROW_ON_ERROR);
            } catch (\JsonException) {
                throw new RuntimeException('options phải là JSON array hợp lệ.', 422);
            }
        }

        if ($dataType === 'select') {
            if (!is_array($options) || $options === []) {
                throw new RuntimeException(
                    'Thông số kiểu select phải có ít nhất một options.',
                    422
                );
            }

            $options = array_values(array_unique(array_filter(
                array_map(
                    static fn($value) => is_scalar($value)
                        ? trim((string) $value)
                        : '',
                    $options
                ),
                static fn($value) => $value !== ''
            )));

            if ($options === []) {
                throw new RuntimeException('Danh sách options không hợp lệ.', 422);
            }
        } else {
            $options = null;
        }

        $required = filter_var(
            $data['is_required'] ?? false,
            FILTER_VALIDATE_BOOLEAN,
            FILTER_NULL_ON_FAILURE
        );
        if ($required === null) {
            throw new RuntimeException('is_required phải là boolean.', 422);
        }

        $sortOrder = filter_var(
            $data['sort_order'] ?? 0,
            FILTER_VALIDATE_INT
        );
        if ($sortOrder === false || $sortOrder < 0) {
            throw new RuntimeException('sort_order phải là số nguyên không âm.', 422);
        }

        return new CategoryAttribute(
            categoryId: $categoryId,
            name: $name,
            code: $code,
            dataType: $dataType,
            unit: $unit,
            options: $options,
            isRequired: $required,
            sortOrder: $sortOrder
        );
    }
}