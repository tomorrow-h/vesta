<?php

namespace App\Entities;

class Cart extends BaseEntity
{
    public int $userId;

    public function __construct(
        int $userId,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->userId = $userId;
    }
}