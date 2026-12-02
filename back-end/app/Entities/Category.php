<?php

namespace App\Entities;

use App\Enums\CategoryStatus;

class Category extends BaseEntity
{
    public ?int $parentId = null;

    public string $name;

    public string $slug;

    public ?string $description = null;

    public int $sortOrder = 0;

    public CategoryStatus $status = CategoryStatus::ACTIVE;

    public function __construct(
        string $name,
        string $slug,
        ?int $parentId = null,
        ?string $description = null,
        int $sortOrder = 0,
        CategoryStatus $status = CategoryStatus::ACTIVE,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->parentId = $parentId;
        $this->name = $name;
        $this->slug = $slug;
        $this->description = $description;
        $this->sortOrder = $sortOrder;
        $this->status = $status;
    }
}