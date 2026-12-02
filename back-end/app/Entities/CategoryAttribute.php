<?php

namespace App\Entities;

class CategoryAttribute extends BaseEntity
{
    public int $categoryId;
    public string $name;
    public string $code;
    public string $dataType;
    public ?string $unit;
    public ?array $options;
    public bool $isRequired;
    public int $sortOrder;

    public function __construct(
        int $categoryId,
        string $name,
        string $code,
        string $dataType = 'text',
        ?string $unit = null,
        ?array $options = null,
        bool $isRequired = false,
        int $sortOrder = 0,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);
        $this->categoryId = $categoryId;
        $this->name = $name;
        $this->code = $code;
        $this->dataType = $dataType;
        $this->unit = $unit;
        $this->options = $options;
        $this->isRequired = $isRequired;
        $this->sortOrder = $sortOrder;
    }
}