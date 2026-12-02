<?php

namespace App\Entities;

use App\Enums\CommentStatus;

class Comment extends BaseEntity
{
    public int $newsId;

    public int $userId;

    public ?int $parentId;
    
    public string $content;

    public CommentStatus $status;

    public function __construct(
        int $newsId,
        int $userId,
        string $content,
        ?int $parentId = null,
        CommentStatus $status = CommentStatus::PENDING,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->newsId = $newsId;
        $this->userId = $userId;
        $this->parentId = $parentId;
        $this->content = $content;
        $this->status = $status;
    }
}