<?php

namespace App\Entities;

use App\Enums\ProductStatus;

class Product extends BaseEntity
{
    public ?int $categoryId = null;

    public string $name;

    public string $slug;

    public ?string $sku = null;

    public ?string $shortDescription = null;

    public ?string $description = null;

    public string $price;

    public int $stockQuantity = 0;

    public ?string $thumbnailImage = null;

    public ?string $thumbnailPublicId = null;

    public ProductStatus $status = ProductStatus::DRAFT;

    public ?int $createdBy = null;

    public ?int $updatedBy = null;

    public function __construct(
        string $name,
        string $slug,
        string $price,
        ?int $categoryId = null,
        ?string $sku = null,
        ?string $shortDescription = null,
        ?string $description = null,
        int $stockQuantity = 0,
        ?string $thumbnailImage = null,
        ?string $thumbnailPublicId = null,
        ProductStatus $status = ProductStatus::DRAFT,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null,
        ?int $createdBy = null,
        ?int $updatedBy = null,
    ) {
        parent::__construct($id, $createdAt, $updatedAt);
        
        $this->categoryId = $categoryId;
        $this->name = $name;
        $this->slug = $slug;
        $this->sku = $sku;
        $this->shortDescription = $shortDescription;
        $this->description = $description;
        $this->price = $price;
        $this->stockQuantity = $stockQuantity;
        $this->thumbnailImage = $thumbnailImage;
        $this->thumbnailPublicId = $thumbnailPublicId;
        $this->status = $status;
        $this->createdBy = $createdBy;
        $this->updatedBy = $updatedBy;
    }
}