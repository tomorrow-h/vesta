<?php

namespace App\Repositories;

use App\Entities\FAQ;
use App\Enums\FAQStatus;
use PDO;

class FAQRepository extends BaseRepository
{
    private function mapToEntity(array $row): FAQ
    {
        return new FAQ(
            question: $row['question'],
            answer: $row['answer'],
            category: $row['category'] ?? 'product',
            sortOrder: (int) $row['sort_order'],
            status: FAQStatus::from($row['status']),
            createdBy: $row['created_by'] !== null
                ? (int) $row['created_by']
                : null,
            updatedBy: $row['updated_by'] !== null
                ? (int) $row['updated_by']
                : null,
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );
    }

    public function findById(int $id): ?FAQ
    {
        $sql = "SELECT * FROM faqs WHERE id = :id LIMIT 1";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * @return FAQ[]
     */
    public function findAll(
        ?string $category = null,
        ?string $status = null,
        string $search = ''
    ): array {
        $where = [];
        $params = [];

        if ($category !== null && $category !== '') {
            $where[] = 'category = :category';
            $params['category'] = $category;
        }

        if ($status !== null && $status !== '') {
            $where[] = 'status = :status';
            $params['status'] = $status;
        }

        if ($search !== '') {
            $where[] = '(question LIKE :q_search OR answer LIKE :a_search)';
            $like = '%' . $search . '%';
            $params['q_search'] = $like;
            $params['a_search'] = $like;
        }

        $whereSql = $where ? 'WHERE ' . implode(' AND ', $where) : '';

        $sql = "
            SELECT *
            FROM faqs
            {$whereSql}
            ORDER BY sort_order ASC, id ASC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    /**
     * @return FAQ[]
     */
    public function findActive(?string $category = null, string $search = ''): array
    {
        return $this->findAll($category, FAQStatus::ACTIVE->value, $search);
    }

    public function create(FAQ $faq): int
    {
        $sql = "
            INSERT INTO faqs (
                category,
                question,
                answer,
                sort_order,
                status,
                created_by,
                updated_by
            ) VALUES (
                :category,
                :question,
                :answer,
                :sort_order,
                :status,
                :created_by,
                :updated_by
            )
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            'category' => $faq->category,
            'question' => $faq->question,
            'answer' => $faq->answer,
            'sort_order' => $faq->sortOrder,
            'status' => $faq->status->value,
            'created_by' => $faq->createdBy,
            'updated_by' => $faq->updatedBy
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(FAQ $faq): bool
    {
        if ($faq->id === null) {
            return false;
        }

        $sql = "
            UPDATE faqs
            SET
                category = :category,
                question = :question,
                answer = :answer,
                sort_order = :sort_order,
                status = :status,
                updated_by = :updated_by
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $faq->id,
            'category' => $faq->category,
            'question' => $faq->question,
            'answer' => $faq->answer,
            'sort_order' => $faq->sortOrder,
            'status' => $faq->status->value,
            'updated_by' => $faq->updatedBy
        ]);
    }

    public function updateStatus(int $id, FAQStatus $status): bool
    {
        $sql = "
            UPDATE faqs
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
        $sql = "DELETE FROM faqs WHERE id = :id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['id' => $id]);
    }
}