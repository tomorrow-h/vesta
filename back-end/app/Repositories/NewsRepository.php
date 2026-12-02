<?php

namespace App\Repositories;

use App\Entities\News;
use App\Enums\NewsStatus;
use PDO;

class NewsRepository extends BaseRepository
{
	private function mapToEntity(array $row): News
	{
		return new News(
			authorId: (int) $row['author_id'],
			title: $row['title'],
			slug: $row['slug'],
			content: $row['content'],
			categoryId: $row['category_id'] !== null
				? (int) $row['category_id']
				: null,
			summary: $row['summary'],
			thumbnailImage: $row['thumbnail_image'],
			metaTitle: $row['meta_title'],
			metaDescription: $row['meta_description'],
			status: NewsStatus::from($row['status']),
			publishedAt: $row['published_at'],
			id: (int) $row['id'],
			createdAt: $row['created_at'],
			updatedAt: $row['updated_at']
		);
	}

	public function findById(int $id): ?News
	{
		$sql = "SELECT * FROM news WHERE id = :id LIMIT 1";

		$stmt = $this->db->prepare($sql);
		$stmt->execute(['id' => $id]);

		$row = $stmt->fetch(PDO::FETCH_ASSOC);

		return $row ? $this->mapToEntity($row) : null;
	}

	public function findBySlug(string $slug): ?News
	{
		$sql = "SELECT * FROM news WHERE slug = :slug LIMIT 1";

		$stmt = $this->db->prepare($sql);
		$stmt->execute(['slug' => $slug]);

		$row = $stmt->fetch(PDO::FETCH_ASSOC);

		return $row ? $this->mapToEntity($row) : null;
	}

	/**
	 * Fetch all the news in the databases.
	 *
	 * @return News[]
	 */
	public function findAll(): array
	{
		$sql = "SELECT * FROM news ORDER BY created_at DESC";

		$stmt = $this->db->query($sql);
		$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

		return array_map(fn(array $row) => $this->mapToEntity($row), $rows);
	}

	/**
	 * Fetch all the publised news in the databases.
	 *
	 * @return News[]
	 */
	public function findPublished(): array
	{
		return $this->queryPublished()['items'];
	}

	public function paginatePublished(int $page, int $limit, string $search, int $categoryId): array
	{
		return $this->queryPublished($page, $limit, $search, $categoryId);
	}

	private function queryPublished(int $page = 1, ?int $limit = null, string $search = '', int $categoryId = 0): array
	{
		$where = " WHERE status = :status AND published_at <= CURRENT_TIMESTAMP";
		$params = ['status' => NewsStatus::PUBLISHED->value];

		if ($categoryId > 0) {
			$where .= " AND category_id = :category";
			$params['category'] = $categoryId;
		}
		if ($search !== '') {
			$where .= " AND LOCATE(:search, CONCAT(title, ' ', COALESCE(summary, ''))) > 0";
			$params['search'] = $search;
		}

		$sql = "SELECT * FROM news" . $where . " ORDER BY published_at DESC, id DESC";
		$pagination = [];
		if ($limit !== null) {
			$count = $this->db->prepare("SELECT COUNT(*) FROM news" . $where);
			$count->execute($params);
			$total = (int) $count->fetchColumn();
			$pages = (int) ceil($total / $limit);
			$page = min($page, max(1, $pages));
			$pagination = ['page' => $page, 'limit' => $limit, 'totalItems' => $total, 'totalPages' => $pages];
			$sql .= " LIMIT :limit OFFSET :offset";
		}

		$stmt = $this->db->prepare($sql);
		foreach ($params as $key => $value) {
			$stmt->bindValue($key, $value, is_int($value) ? PDO::PARAM_INT : PDO::PARAM_STR);
		}
		if ($limit !== null) {
			$stmt->bindValue('limit', $limit, PDO::PARAM_INT);
			$stmt->bindValue('offset', ($page - 1) * $limit, PDO::PARAM_INT);
		}
		$stmt->execute();

		return [
			'items' => array_map(fn(array $row) => $this->mapToEntity($row), $stmt->fetchAll(PDO::FETCH_ASSOC)),
			'pagination' => $pagination,
		];
	}

	/**
	 * Fetch news based on category they belong to.
	 *
	 * @return News[]
	 */
	public function findByCategoryId(int $categoryId): array
	{
		$sql = "SELECT * FROM news"
		       . " WHERE category_id = :category_id"
		       . " ORDER BY created_at DESC";

		$stmt = $this->db->prepare($sql);
		$stmt->execute(['category_id' => $categoryId]);

		$rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

		return array_map(fn(array $row) => $this->mapToEntity($row), $rows);
	}

	public function create(News $news): int
	{
		$sql = "INSERT INTO news ("
		       . "category_id, "
		       . "author_id, "
		       . "title, "
		       . "slug, "
		       . "summary, "
		       . "content, "
		       . "thumbnail_image, "
		       . "meta_title, "
		       . "meta_description, "
		       . "status, "
		       . "published_at"
		       . ") VALUES ("
		       . ":category_id, "
		       . ":author_id, "
		       . ":title, "
		       . ":slug, "
		       . ":summary, "
		       . ":content, "
		       . ":thumbnail_image, "
		       . ":meta_title, "
		       . ":meta_description, "
		       . ":status, "
		       . ":published_at"
		       . ")";

		$stmt = $this->db->prepare($sql);

		$stmt->execute([
			'category_id' => $news->categoryId,
			'author_id' => $news->authorId,
			'title' => $news->title,
			'slug' => $news->slug,
			'summary' => $news->summary,
			'content' => $news->content,
			'thumbnail_image' => $news->thumbnailImage,
			'meta_title' => $news->metaTitle,
			'meta_description' => $news->metaDescription,
			'status' => $news->status->value,
			'published_at' => $news->publishedAt
		]);

		return (int) $this->db->lastInsertId();
	}

	public function update(News $news): bool
	{
		if ($news->id === null) {
			return false;
		}

		$sql = "UPDATE news"
		       . " SET category_id = :category_id,"
		       . " title = :title,"
		       . " slug = :slug,"
		       . " summary = :summary,"
		       . " content = :content,"
		       . " thumbnail_image = :thumbnail_image,"
		       . " meta_title = :meta_title,"
		       . " meta_description = :meta_description,"
		       . " status = :status,"
		       . " published_at = :published_at"
		       . " WHERE id = :id";

		$stmt = $this->db->prepare($sql);

		return $stmt->execute([
			'id' => $news->id,
			'category_id' => $news->categoryId,
			'title' => $news->title,
			'slug' => $news->slug,
			'summary' => $news->summary,
			'content' => $news->content,
			'thumbnail_image' => $news->thumbnailImage,
			'meta_title' => $news->metaTitle,
			'meta_description' => $news->metaDescription,
			'status' => $news->status->value,
			'published_at' => $news->publishedAt
		]);
	}

	public function updateStatus(int $id, NewsStatus $status): bool
	{
		$sql = "UPDATE news"
		       . " SET status = :status"
		       . " WHERE id = :id";

		$stmt = $this->db->prepare($sql);

		return $stmt->execute([
			'id' => $id,
			'status' => $status->value
		]);
	}

	public function delete(int $id): bool
	{
		$sql = "DELETE FROM news WHERE id = :id";

		$stmt = $this->db->prepare($sql);

		return $stmt->execute(['id' => $id]);
	}
}
