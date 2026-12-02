<?php

namespace App\Repositories;

use App\Entities\CategoryAttribute;
use PDO;

class CategoryAttributeRepository extends BaseRepository
{
    private function mapToEntity(array $row): CategoryAttribute
    {
        $options = null;
        if (!empty($row['options'])) {
            $decoded = json_decode((string) $row['options'], true);
            $options = is_array($decoded) ? $decoded : null;
        }

        return new CategoryAttribute(
            categoryId: (int) $row['category_id'],
            name: $row['name'],
            code: $row['code'],
            dataType: $row['data_type'],
            unit: $row['unit'],
            options: $options,
            isRequired: (bool) $row['is_required'],
            sortOrder: (int) $row['sort_order'],
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );
    }

    public function findById(int $id): ?CategoryAttribute
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM category_attributes WHERE id = :id LIMIT 1'
        );
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /** @return CategoryAttribute[] */
    public function findByCategoryId(int $categoryId): array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM category_attributes
             WHERE category_id = :category_id
             ORDER BY sort_order ASC, id ASC'
        );
        $stmt->execute(['category_id' => $categoryId]);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $stmt->fetchAll(PDO::FETCH_ASSOC)
        );
    }

    public function existsCode(
        int $categoryId,
        string $code,
        ?int $excludeId = null
    ): bool {
        $sql = 'SELECT 1 FROM category_attributes
                WHERE category_id = :category_id AND code = :code';
        $params = ['category_id' => $categoryId, 'code' => $code];

        if ($excludeId !== null) {
            $sql .= ' AND id <> :exclude_id';
            $params['exclude_id'] = $excludeId;
        }

        $stmt = $this->db->prepare($sql . ' LIMIT 1');
        $stmt->execute($params);

        return (bool) $stmt->fetchColumn();
    }

    public function hasProductValues(int $attributeId): bool
    {
        $stmt = $this->db->prepare(
            'SELECT 1 FROM product_attribute_values
             WHERE attribute_id = :attribute_id LIMIT 1'
        );
        $stmt->execute(['attribute_id' => $attributeId]);

        return (bool) $stmt->fetchColumn();
    }

    public function create(CategoryAttribute $attribute): int
    {
        $stmt = $this->db->prepare(
            'INSERT INTO category_attributes
                (category_id, name, code, data_type, unit, options,
                 is_required, sort_order)
             VALUES
                (:category_id, :name, :code, :data_type, :unit, :options,
                 :is_required, :sort_order)'
        );

        $stmt->execute([
            'category_id' => $attribute->categoryId,
            'name' => $attribute->name,
            'code' => $attribute->code,
            'data_type' => $attribute->dataType,
            'unit' => $attribute->unit,
            'options' => $attribute->options === null
                ? null
                : json_encode($attribute->options, JSON_UNESCAPED_UNICODE),
            'is_required' => $attribute->isRequired ? 1 : 0,
            'sort_order' => $attribute->sortOrder,
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(CategoryAttribute $attribute): bool
    {
        if ($attribute->id === null) {
            return false;
        }

        $stmt = $this->db->prepare(
            'UPDATE category_attributes
             SET name = :name,
                 code = :code,
                 data_type = :data_type,
                 unit = :unit,
                 options = :options,
                 is_required = :is_required,
                 sort_order = :sort_order
             WHERE id = :id'
        );

        return $stmt->execute([
            'id' => $attribute->id,
            'name' => $attribute->name,
            'code' => $attribute->code,
            'data_type' => $attribute->dataType,
            'unit' => $attribute->unit,
            'options' => $attribute->options === null
                ? null
                : json_encode($attribute->options, JSON_UNESCAPED_UNICODE),
            'is_required' => $attribute->isRequired ? 1 : 0,
            'sort_order' => $attribute->sortOrder,
        ]);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare(
            'DELETE FROM category_attributes WHERE id = :id'
        );

        return $stmt->execute(['id' => $id]);
    }
}