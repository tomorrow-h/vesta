<?php

namespace App\Entities;

use App\Enums\FAQStatus;

class FAQ extends BaseEntity
{
    public string $category;

    public string $question;

    public string $answer;

    public int $sortOrder;

    public FAQStatus $status;

    public ?int $createdBy;

    public ?int $updatedBy;

    public function __construct(
        string $question,
        string $answer,
        int $sortOrder = 0,
        FAQStatus $status = FAQStatus::ACTIVE,
        ?int $createdBy = null,
        ?int $updatedBy = null,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null,
        string $category = 'product'
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->category = $category;
        $this->question = $question;
        $this->answer = $answer;
        $this->sortOrder = $sortOrder;
        $this->status = $status;
        $this->createdBy = $createdBy;
        $this->updatedBy = $updatedBy;
    }
}