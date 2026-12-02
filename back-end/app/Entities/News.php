<?php

namespace App\Entities;

use App\Enums\NewsStatus;

class News extends BaseEntity
{
    public ?int $categoryId;

    public int $authorId;

    public string $title;

    public string $slug;

    public ?string $summary;

    public string $content;

    public ?string $thumbnailImage;

    public ?string $metaTitle;

    public ?string $metaDescription;

    public NewsStatus $status;

    public ?string $publishedAt;

    public function __construct(
        int $authorId,
        string $title,
        string $slug,
        string $content,
        ?int $categoryId = null,
        ?string $summary = null,
        ?string $thumbnailImage = null,
        ?string $metaTitle = null,
        ?string $metaDescription = null,
        NewsStatus $status = NewsStatus::DRAFT,
        ?string $publishedAt = null,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->categoryId = $categoryId;
        $this->authorId = $authorId;
        $this->title = $title;
        $this->slug = $slug;
        $this->summary = $summary;
        $this->content = $content;
        $this->thumbnailImage = $thumbnailImage;
        $this->metaTitle = $metaTitle;
        $this->metaDescription = $metaDescription;
        $this->status = $status;
        $this->publishedAt = $publishedAt;
    }
}