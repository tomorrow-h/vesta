<?php

namespace App\Entities;

use App\Enums\CategoryStatus;

class NewsCategory extends BaseEntity
{
    public string $name;

    public string $slug;

    public ?string $description;

    public int $sortOrder;

    public CategoryStatus $status;

    public function __construct(
        string $name,
        string $slug,
        ?string $description = null,
        int $sortOrder = 0,
        CategoryStatus $status = CategoryStatus::ACTIVE,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->name = $name;
        $this->slug = $slug;
        $this->description = $description;
        $this->sortOrder = $sortOrder;
        $this->status = $status;
    }
}