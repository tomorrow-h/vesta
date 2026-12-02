<?php

namespace App\Entities;

class OrderItem extends BaseEntity
{
    public int $orderId;

    public ?int $productId = null;

    public string $productName;

    public ?string $productSku = null;

    public string $unitPrice;

    public int $quantity;

    public string $lineTotal;

    public function __construct(
        int $orderId,
        string $productName,
        string $unitPrice,
        int $quantity,
        string $lineTotal,
        ?int $productId = null,
        ?string $productSku = null,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);
        
        $this->orderId = $orderId;
        $this->productId = $productId;
        $this->productName = $productName;
        $this->productSku = $productSku;
        $this->unitPrice = $unitPrice;
        $this->quantity = $quantity;
        $this->lineTotal = $lineTotal;
    }
}