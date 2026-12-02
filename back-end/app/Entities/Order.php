<?php

namespace App\Entities;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\PaymentMethod;

class Order extends BaseEntity
{
    public string $orderCode;

    public int $userId;

    public string $customerName;

    public string $customerEmail;

    public string $customerPhone;

    public string $shippingAddress;

    public ?string $customerNote = null;

    public string $subtotal;

    public string $shippingFee = '0.00';

    public string $discountAmount = '0.00';

    public string $totalAmount;

    public PaymentMethod $paymentMethod = PaymentMethod::COD;

    public PaymentStatus $paymentStatus = PaymentStatus::UNPAID;

    public OrderStatus $orderStatus = OrderStatus::PENDING;

    public ?string $placedAt = null;

    public int $itemCount;

    public function __construct(
        string $orderCode,
        int $userId,
        string $customerName,
        string $customerEmail,
        string $customerPhone,
        string $shippingAddress,
        string $subtotal,
        string $totalAmount,
        PaymentMethod $paymentMethod = PaymentMethod::COD,
        ?string $customerNote = null,
        string $shippingFee = '0.00',
        string $discountAmount = '0.00',
        PaymentStatus $paymentStatus = PaymentStatus::UNPAID,
        OrderStatus $orderStatus = OrderStatus::PENDING,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null,
        ?string $placedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);
        
        $this->orderCode = $orderCode;
        $this->userId = $userId;
        $this->customerName = $customerName;
        $this->customerEmail = $customerEmail;
        $this->customerPhone = $customerPhone;
        $this->shippingAddress = $shippingAddress;
        $this->customerNote = $customerNote;
        $this->subtotal = $subtotal;
        $this->shippingFee = $shippingFee;
        $this->discountAmount = $discountAmount;
        $this->totalAmount = $totalAmount;
        $this->paymentMethod = $paymentMethod;
        $this->paymentStatus = $paymentStatus;
        $this->orderStatus = $orderStatus;
        $this->placedAt = $placedAt;
    }
}
