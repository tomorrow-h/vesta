<?php

namespace App\Entities;

class ProductAttributeValue extends BaseEntity
{
    public int $productId;
    public int $attributeId;
    public ?string $value;

    public function __construct(
        int $productId,
        int $attributeId,
        ?string $value,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);
        $this->productId = $productId;
        $this->attributeId = $attributeId;
        $this->value = $value;
    }
}