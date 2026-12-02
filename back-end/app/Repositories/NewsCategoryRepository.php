<?php

namespace App\Repositories;

use App\Entities\NewsCategory;
use App\Enums\CategoryStatus;
use PDO;

class NewsCategoryRepository extends BaseRepository
{
    private function mapToEntity(array $row): NewsCategory
    {
        $category = new NewsCategory(
            name: $row['name'],
            slug: $row['slug'],
            description: $row['description'],
            sortOrder: (int) $row['sort_order'],
            status: CategoryStatus::from($row['status']),
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );

        return $category;
    }

    public function findById(int $id): ?NewsCategory
    {
        $sql = "SELECT * FROM news_categories WHERE id = :id LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    public function findBySlug(string $slug): ?NewsCategory
    {
        $sql = "SELECT * FROM news_categories WHERE slug = :slug LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['slug' => $slug]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    public function findAll(): array
    {
        $sql = "
            SELECT *
            FROM news_categories
            ORDER BY sort_order ASC, id DESC
        ";

        $stmt = $this->db->query($sql);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $stmt->fetchAll(PDO::FETCH_ASSOC)
        );
    }

    public function findActive(): array
    {
        $sql = "
            SELECT *
            FROM news_categories
            WHERE status = :status
            ORDER BY sort_order ASC, id DESC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'status' => CategoryStatus::ACTIVE->value
        ]);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $stmt->fetchAll(PDO::FETCH_ASSOC)
        );
    }

    public function create(NewsCategory $category): int
    {
        $sql = "
            INSERT INTO news_categories (
                name,
                slug,
                description,
                sort_order,
                status
            ) VALUES (
                :name,
                :slug,
                :description,
                :sort_order,
                :status
            )
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'name' => $category->name,
            'slug' => $category->slug,
            'description' => $category->description,
            'sort_order' => $category->sortOrder,
            'status' => $category->status->value
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(NewsCategory $category): bool
    {
        $sql = "
            UPDATE news_categories
            SET
                name = :name,
                slug = :slug,
                description = :description,
                sort_order = :sort_order,
                status = :status
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'name' => $category->name,
            'slug' => $category->slug,
            'description' => $category->description,
            'sort_order' => $category->sortOrder,
            'status' => $category->status->value,
            'id' => $category->id
        ]);
    }

    public function updateStatus(int $id, CategoryStatus $status): bool
    {
        $sql = "
            UPDATE news_categories
            SET status = :status
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'status' => $status->value,
            'id' => $id
        ]);
    }

    public function delete(int $id): bool
    {
        $sql = "DELETE FROM news_categories WHERE id = :id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['id' => $id]);
    }
}