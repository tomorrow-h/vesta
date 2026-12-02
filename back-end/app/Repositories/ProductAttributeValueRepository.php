<?php

namespace App\Repositories;

use App\Entities\ProductAttributeValue;
use PDO;

class ProductAttributeValueRepository extends BaseRepository
{
    /**
     * Trả về thông số theo sản phẩm, kèm định nghĩa thuộc danh mục.
     */
    public function findByProductId(int $productId): array
    {
        $stmt = $this->db->prepare(
            'SELECT
                ca.id AS attribute_id,
                ca.name,
                ca.code,
                ca.data_type,
                ca.unit,
                ca.options,
                ca.sort_order,
                pav.value
             FROM product_attribute_values pav
             INNER JOIN category_attributes ca ON ca.id = pav.attribute_id
             WHERE pav.product_id = :product_id
             ORDER BY ca.sort_order ASC, ca.id ASC'
        );
        $stmt->execute(['product_id' => $productId]);

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(static function (array $row): array {
            $options = null;
            if (!empty($row['options'])) {
                $decoded = json_decode((string) $row['options'], true);
                $options = is_array($decoded) ? $decoded : null;
            }

            return [
                'attributeId' => (int) $row['attribute_id'],
                'name' => $row['name'],
                'code' => $row['code'],
                'dataType' => $row['data_type'],
                'value' => $row['value'],
                'unit' => $row['unit'],
                'options' => $options,
                'sortOrder' => (int) $row['sort_order'],
            ];
        }, $rows);
    }

    /**
     * Thay thế toàn bộ giá trị thông số. Phải được gọi trong transaction
     * của ProductService.
     *
     * @param ProductAttributeValue[] $values
     */
    public function replaceForProduct(int $productId, array $values): void
    {
        $delete = $this->db->prepare(
            'DELETE FROM product_attribute_values WHERE product_id = :product_id'
        );
        $delete->execute(['product_id' => $productId]);

        if ($values === []) {
            return;
        }

        $insert = $this->db->prepare(
            'INSERT INTO product_attribute_values
                (product_id, attribute_id, value)
             VALUES (:product_id, :attribute_id, :value)'
        );

        foreach ($values as $item) {
            $insert->execute([
                'product_id' => $item->productId,
                'attribute_id' => $item->attributeId,
                'value' => $item->value,
            ]);
        }
    }
}