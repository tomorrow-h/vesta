<?php

namespace App\Entities;

class ProductImage extends BaseEntity
{
    public int $productId;

    public string $imagePath;

    public ?string $cloudinaryPublicId = null;

    public ?string $altText = null;

    public int $sortOrder = 0;

    public function __construct(
        int $productId,
        string $imagePath,
        ?string $cloudinaryPublicId = null,
        ?string $altText = null,
        int $sortOrder = 0,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->productId = $productId;
        $this->imagePath = $imagePath;
        $this->cloudinaryPublicId = $cloudinaryPublicId;
        $this->altText = $altText;
        $this->sortOrder = $sortOrder;
    }
}