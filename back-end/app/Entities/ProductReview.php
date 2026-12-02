<?php

namespace App\Entities;

use App\Enums\CommentStatus;

class ProductReview extends BaseEntity
{
    public int $productId;

    public int $userId;

    public int $rating;

    public string $content;

    public CommentStatus $status;

    public function __construct(
        int $productId,
        int $userId,
        int $rating,
        string $content,
        CommentStatus $status = CommentStatus::PENDING,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->productId = $productId;
        $this->userId = $userId;
        $this->rating = $rating;
        $this->content = $content;
        $this->status = $status;
    }
}
