<?php

namespace App\Entities;

use App\Enums\PageContentStatus;

class PageContent extends BaseEntity
{
    public string $pageKey;

    public string $title;

    public ?string $content;

    public ?string $imagePath;

    public ?string $metaTitle;

    public ?string $metaDescription;

    public PageContentStatus $status;

    public ?int $updatedBy;

    public function __construct(
        string $pageKey,
        string $title,
        ?string $content = null,
        ?string $imagePath = null,
        ?string $metaTitle = null,
        ?string $metaDescription = null,
        PageContentStatus $status = PageContentStatus::DRAFT,
        ?int $updatedBy = null,
        ?int $id = null,
        ?string $createdAt = null,
        ?string $updatedAt = null
    ) {
        parent::__construct($id, $createdAt, $updatedAt);

        $this->pageKey = $pageKey;
        $this->title = $title;
        $this->content = $content;
        $this->imagePath = $imagePath;
        $this->metaTitle = $metaTitle;
        $this->metaDescription = $metaDescription;
        $this->status = $status;
        $this->updatedBy = $updatedBy;
    }
}