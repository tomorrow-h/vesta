<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Entities\Comment;
use App\Enums\CommentStatus;
use PDO;

class CommentRepository extends BaseRepository
{
	private function mapToEntity(array $row): Comment
	{
		return new Comment(
			newsId: (int) $row['news_id'],
			userId: (int) $row['user_id'],
			content: $row['content'],
			parentId: $row['parent_id'] !== null
				? (int) $row['parent_id']
				: null,
			status: CommentStatus::from($row['status']),
			id: (int) $row['id'],
			createdAt: $row['created_at'],
			updatedAt: $row['updated_at']
		);
	}

	public function findAll(): array
	{
		$rows = $this->db
			->query('SELECT * FROM comments ORDER BY created_at DESC, id DESC')
			->fetchAll(PDO::FETCH_ASSOC);

		return array_map(fn(array $row) => $this->mapToEntity($row), $rows);
	}

	public function findById(int $id): ?Comment
	{
		$sql = "SELECT * FROM comments WHERE id = :id LIMIT 1";

		$stmt = $this->db->prepare($sql);
		$stmt->execute(['id' => $id]);

		$row = $stmt->fetch(PDO::FETCH_ASSOC);

		return $row ? $this->mapToEntity($row) : null;
	}

	/**
	 * Phân trang bình luận được hiển thị của bài viết, mới nhất trước.
	 *
	 * @param int $newsId News post identifier
	 * @param int $page One-based page number
	 * @param int $limit Maximum comments per page
	 * @return array{items: Comment[], total: int}
	 */
	public function paginateApprovedByNewsId(int $newsId, int $page, int $limit): array
	{
		$count = $this->db->prepare("SELECT COUNT(*) FROM comments WHERE news_id = :news_id AND status = 'approved'");
		$count->execute(['news_id' => $newsId]);

		$stmt = $this->db->prepare("
			SELECT * FROM comments
			WHERE news_id = :news_id AND status = 'approved'
			ORDER BY created_at DESC, id DESC
			LIMIT :limit OFFSET :offset
		");
		$stmt->bindValue('news_id', $newsId, PDO::PARAM_INT);
		$stmt->bindValue('limit', $limit, PDO::PARAM_INT);
		$stmt->bindValue('offset', ($page - 1) * $limit, PDO::PARAM_INT);
		$stmt->execute();

		return [
			'items' => array_map(fn(array $row) => $this->mapToEntity($row), $stmt->fetchAll(PDO::FETCH_ASSOC)),
			'total' => (int) $count->fetchColumn(),
		];
	}

	/**
	 * Lấy bình luận gốc của bài viết.
	 *
	 * @return Comment[]
	 */
	public function findRootCommentsByNewsId(int $newsId): array
	{
		$sql = "
            SELECT *
            FROM comments
            WHERE news_id = :news_id
              AND parent_id IS NULL
            ORDER BY created_at DESC
        ";

		$stmt = $this->db->prepare($sql);
		$stmt->execute(['news_id' => $newsId]);

		$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

		return array_map(
			fn(array $row) => $this->mapToEntity($row),
			$rows
		);
	}

	/**
	 * Lấy câu trả lời của một bình luận.
	 *
	 * @return Comment[]
	 */
	public function findReplies(int $parentId): array
	{
		$sql = "
            SELECT *
            FROM comments
            WHERE parent_id = :parent_id
            ORDER BY created_at ASC
        ";

		$stmt = $this->db->prepare($sql);
		$stmt->execute(['parent_id' => $parentId]);

		$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

		return array_map(
			fn(array $row) => $this->mapToEntity($row),
			$rows
		);
	}

	/**
	 * Lấy bình luận của một người dùng.
	 *
	 * @return Comment[]
	 */
	public function findByUserId(int $userId): array
	{
		$sql = "
            SELECT *
            FROM comments
            WHERE user_id = :user_id
            ORDER BY created_at DESC
        ";

		$stmt = $this->db->prepare($sql);
		$stmt->execute(['user_id' => $userId]);

		$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

		return array_map(
			fn(array $row) => $this->mapToEntity($row),
			$rows
		);
	}

	public function create(Comment $comment): int
	{
		$sql = "
            INSERT INTO comments (
                news_id,
                user_id,
                parent_id,
                content,
                status
            ) VALUES (
                :news_id,
                :user_id,
                :parent_id,
                :content,
                :status
            )
        ";

		$stmt = $this->db->prepare($sql);

		$stmt->execute([
			'news_id' => $comment->newsId,
			'user_id' => $comment->userId,
			'parent_id' => $comment->parentId,
			'content' => $comment->content,
			'status' => $comment->status->value
		]);

		return (int) $this->db->lastInsertId();
	}

	public function update(Comment $comment): bool
	{
		if ($comment->id === null) {
			return false;
		}

		$sql = "
            UPDATE comments
            SET
                content = :content,
                status = :status
            WHERE id = :id
        ";

		$stmt = $this->db->prepare($sql);

		return $stmt->execute([
			'id' => $comment->id,
			'content' => $comment->content,
			'status' => $comment->status->value
		]);
	}

	public function updateStatus(
		int $id,
		CommentStatus $status
	): bool {
		$sql = "
            UPDATE comments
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
		$sql = "DELETE FROM comments WHERE id = :id";

		$stmt = $this->db->prepare($sql);

		return $stmt->execute(['id' => $id]);
	}
}
