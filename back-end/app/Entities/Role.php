<?php

namespace App\Entities;

class Role extends BaseEntity
{
    public string $name;

    public ?string $description = null;

    public function __construct(
        string $name,
        ?string $description = null,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);
        
        $this->name = $name;
        $this->description = $description;
    }
}