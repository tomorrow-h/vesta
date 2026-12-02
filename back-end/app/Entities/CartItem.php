<?php

namespace App\Entities;

class CartItem extends BaseEntity
{
    public int $cartId;

    public int $productId;

    public int $quantity = 1;

    public function __construct(
        int $cartId,
        int $productId,
        int $quantity = 1,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->cartId = $cartId;
        $this->productId = $productId;
        $this->quantity = $quantity;
    }
}