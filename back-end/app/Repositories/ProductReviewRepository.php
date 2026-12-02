<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Entities\ProductReview;
use App\Enums\CommentStatus;
use PDO;

class ProductReviewRepository extends BaseRepository
{
	/** Cột trả về cho danh sách, kèm tên người đánh giá và tên sản phẩm. */
	private const SELECT_WITH_NAMES = '
		SELECT r.*, u.full_name AS user_name, p.name AS product_name, p.slug AS product_slug
		FROM product_reviews r
		LEFT JOIN users u ON u.id = r.user_id
		LEFT JOIN products p ON p.id = r.product_id
	';

	private function mapToEntity(array $row): ProductReview
	{
		return new ProductReview(
			productId: (int) $row['product_id'],
			userId: (int) $row['user_id'],
			rating: (int) $row['rating'],
			content: $row['content'],
			status: CommentStatus::from($row['status']),
			id: (int) $row['id'],
			createdAt: $row['created_at'],
			updatedAt: $row['updated_at']
		);
	}

	/** Dòng thô (đã join) để controller serialize kèm tên. */
	private function mapRow(array $row): array
	{
		return [
			'review' => $this->mapToEntity($row),
			'userName' => $row['user_name'] ?? null,
			'productName' => $row['product_name'] ?? null,
			'productSlug' => $row['product_slug'] ?? null,
		];
	}

	public function findById(int $id): ?ProductReview
	{
		$stmt = $this->db->prepare('SELECT * FROM product_reviews WHERE id = :id LIMIT 1');
		$stmt->execute(['id' => $id]);
		$row = $stmt->fetch(PDO::FETCH_ASSOC);

		return $row ? $this->mapToEntity($row) : null;
	}

	public function findByProductAndUser(int $productId, int $userId): ?ProductReview
	{
		$stmt = $this->db->prepare(
			'SELECT * FROM product_reviews WHERE product_id = :product_id AND user_id = :user_id LIMIT 1'
		);
		$stmt->execute(['product_id' => $productId, 'user_id' => $userId]);
		$row = $stmt->fetch(PDO::FETCH_ASSOC);

		return $row ? $this->mapToEntity($row) : null;
	}

	/**
	 * Đánh giá đã duyệt của một sản phẩm, mới nhất trước.
	 *
	 * @return array{items: array<int, array>, total: int}
	 */
	public function paginateApprovedByProduct(int $productId, int $page, int $limit): array
	{
		$count = $this->db->prepare(
			"SELECT COUNT(*) FROM product_reviews WHERE product_id = :product_id AND status = 'approved'"
		);
		$count->execute(['product_id' => $productId]);

		$stmt = $this->db->prepare(self::SELECT_WITH_NAMES . "
			WHERE r.product_id = :product_id AND r.status = 'approved'
			ORDER BY r.created_at DESC, r.id DESC
			LIMIT :limit OFFSET :offset
		");
		$stmt->bindValue('product_id', $productId, PDO::PARAM_INT);
		$stmt->bindValue('limit', $limit, PDO::PARAM_INT);
		$stmt->bindValue('offset', ($page - 1) * $limit, PDO::PARAM_INT);
		$stmt->execute();

		return [
			'items' => array_map(fn(array $row) => $this->mapRow($row), $stmt->fetchAll(PDO::FETCH_ASSOC)),
			'total' => (int) $count->fetchColumn(),
		];
	}

	/**
	 * Điểm trung bình và phân bố số sao (chỉ tính đánh giá đã duyệt).
	 *
	 * @return array{average: float, total: int, distribution: array<string, int>}
	 */
	public function summaryForProduct(int $productId): array
	{
		$stmt = $this->db->prepare(
			"SELECT rating, COUNT(*) AS total FROM product_reviews
			 WHERE product_id = :product_id AND status = 'approved'
			 GROUP BY rating"
		);
		$stmt->execute(['product_id' => $productId]);

		$distribution = ['5' => 0, '4' => 0, '3' => 0, '2' => 0, '1' => 0];
		$total = 0;
		$sum = 0;
		foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
			$rating = (int) $row['rating'];
			$distribution[(string) $rating] = (int) $row['total'];
			$total += (int) $row['total'];
			$sum += $rating * (int) $row['total'];
		}

		return [
			'average' => $total > 0 ? round($sum / $total, 1) : 0.0,
			'total' => $total,
			'distribution' => $distribution,
		];
	}

	/**
	 * Danh sách cho admin: lọc trạng thái, số sao, từ khóa; có phân trang.
	 *
	 * @return array{items: array<int, array>, total: int}
	 */
	public function paginateForAdmin(int $page, int $limit, ?CommentStatus $status, ?int $rating, string $search): array
	{
		$where = [];
		$params = [];
		if ($status) {
			$where[] = 'r.status = :status';
			$params['status'] = $status->value;
		}
		if ($rating) {
			$where[] = 'r.rating = :rating';
			$params['rating'] = $rating;
		}
		if ($search !== '') {
			$where[] = '(r.content LIKE :s1 OR u.full_name LIKE :s2 OR p.name LIKE :s3)';
			$like = '%' . $search . '%';
			$params += ['s1' => $like, 's2' => $like, 's3' => $like];
		}
		$whereSql = $where ? 'WHERE ' . implode(' AND ', $where) : '';

		$count = $this->db->prepare("
			SELECT COUNT(*) FROM product_reviews r
			LEFT JOIN users u ON u.id = r.user_id
			LEFT JOIN products p ON p.id = r.product_id
			{$whereSql}
		");
		$count->execute($params);

		$stmt = $this->db->prepare(self::SELECT_WITH_NAMES . "
			{$whereSql}
			ORDER BY r.created_at DESC, r.id DESC
			LIMIT :limit OFFSET :offset
		");
		foreach ($params as $key => $value) {
			$stmt->bindValue($key, $value, is_int($value) ? PDO::PARAM_INT : PDO::PARAM_STR);
		}
		$stmt->bindValue('limit', $limit, PDO::PARAM_INT);
		$stmt->bindValue('offset', ($page - 1) * $limit, PDO::PARAM_INT);
		$stmt->execute();

		return [
			'items' => array_map(fn(array $row) => $this->mapRow($row), $stmt->fetchAll(PDO::FETCH_ASSOC)),
			'total' => (int) $count->fetchColumn(),
		];
	}

	/** @return array<string, int> Số đánh giá theo từng trạng thái. */
	public function countByStatus(): array
	{
		$counts = array_fill_keys(array_map(fn(CommentStatus $s) => $s->value, CommentStatus::cases()), 0);
		$rows = $this->db->query('SELECT status, COUNT(*) AS total FROM product_reviews GROUP BY status')
			->fetchAll(PDO::FETCH_ASSOC);
		foreach ($rows as $row) {
			$counts[$row['status']] = (int) $row['total'];
		}

		return $counts;
	}

	public function create(ProductReview $review): int
	{
		$stmt = $this->db->prepare('
			INSERT INTO product_reviews (product_id, user_id, rating, content, status)
			VALUES (:product_id, :user_id, :rating, :content, :status)
		');
		$stmt->execute([
			'product_id' => $review->productId,
			'user_id' => $review->userId,
			'rating' => $review->rating,
			'content' => $review->content,
			'status' => $review->status->value,
		]);

		return (int) $this->db->lastInsertId();
	}

	public function update(ProductReview $review): bool
	{
		$stmt = $this->db->prepare('
			UPDATE product_reviews SET rating = :rating, content = :content, status = :status WHERE id = :id
		');

		return $stmt->execute([
			'id' => $review->id,
			'rating' => $review->rating,
			'content' => $review->content,
			'status' => $review->status->value,
		]);
	}

	public function updateStatus(int $id, CommentStatus $status): bool
	{
		$stmt = $this->db->prepare('UPDATE product_reviews SET status = :status WHERE id = :id');

		return $stmt->execute(['id' => $id, 'status' => $status->value]);
	}

	public function delete(int $id): bool
	{
		$stmt = $this->db->prepare('DELETE FROM product_reviews WHERE id = :id');

		return $stmt->execute(['id' => $id]);
	}
}
