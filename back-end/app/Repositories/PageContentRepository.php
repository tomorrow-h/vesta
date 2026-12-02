<?php

namespace App\Repositories;

use App\Entities\PageContent;
use App\Enums\PageContentStatus;
use PDO;

class PageContentRepository extends BaseRepository
{
    private function mapToEntity(array $row): PageContent
    {
        return new PageContent(
            pageKey: $row['page_key'],
            title: $row['title'],
            content: $row['content'],
            imagePath: $row['image_path'],
            metaTitle: $row['meta_title'],
            metaDescription: $row['meta_description'],
            status: PageContentStatus::from($row['status']),
            updatedBy: $row['updated_by'] !== null
                ? (int) $row['updated_by']
                : null,
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );
    }

    public function findById(int $id): ?PageContent
    {
        $sql = "
            SELECT *
            FROM page_contents
            WHERE id = :id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    public function findByPageKey(string $pageKey): ?PageContent
    {
        $sql = "
            SELECT *
            FROM page_contents
            WHERE page_key = :page_key
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['page_key' => $pageKey]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * Lấy toàn bộ nội dung trang.
     *
     * @return PageContent[]
     */
    public function findAll(): array
    {
        $sql = "
            SELECT *
            FROM page_contents
            ORDER BY id ASC
        ";

        $stmt = $this->db->query($sql);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    /**
     * Lấy các trang đã xuất bản.
     *
     * @return PageContent[]
     */
    public function findPublished(): array
    {
        $sql = "
            SELECT *
            FROM page_contents
            WHERE status = :status
            ORDER BY id ASC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'status' => PageContentStatus::PUBLISHED->value
        ]);

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    public function create(PageContent $pageContent): int
    {
        $sql = "
            INSERT INTO page_contents (
                page_key,
                title,
                content,
                image_path,
                meta_title,
                meta_description,
                status,
                updated_by
            ) VALUES (
                :page_key,
                :title,
                :content,
                :image_path,
                :meta_title,
                :meta_description,
                :status,
                :updated_by
            )
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            'page_key' => $pageContent->pageKey,
            'title' => $pageContent->title,
            'content' => $pageContent->content,
            'image_path' => $pageContent->imagePath,
            'meta_title' => $pageContent->metaTitle,
            'meta_description' => $pageContent->metaDescription,
            'status' => $pageContent->status->value,
            'updated_by' => $pageContent->updatedBy
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(PageContent $pageContent): bool
    {
        if ($pageContent->id === null) {
            return false;
        }

        $sql = "
            UPDATE page_contents
            SET
                page_key = :page_key,
                title = :title,
                content = :content,
                image_path = :image_path,
                meta_title = :meta_title,
                meta_description = :meta_description,
                status = :status,
                updated_by = :updated_by
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $pageContent->id,
            'page_key' => $pageContent->pageKey,
            'title' => $pageContent->title,
            'content' => $pageContent->content,
            'image_path' => $pageContent->imagePath,
            'meta_title' => $pageContent->metaTitle,
            'meta_description' => $pageContent->metaDescription,
            'status' => $pageContent->status->value,
            'updated_by' => $pageContent->updatedBy
        ]);
    }

    public function updateStatus(
        int $id,
        PageContentStatus $status
    ): bool {
        $sql = "
            UPDATE page_contents
            SET status = :status
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $id,
            'status' => $status->value
        ]);
    }

    public function delete(int $id): bool
    {
        $sql = "
            DELETE FROM page_contents
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['id' => $id]);
    }
}