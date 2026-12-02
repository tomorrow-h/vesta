<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Routing\Route;

use App\Controllers\Concerns\JsonApi;
use App\Entities\Comment;
use App\Enums\CommentStatus;
use App\Enums\NewsStatus;
use App\Repositories\CommentRepository;
use App\Repositories\NewsRepository;
use App\Repositories\RoleRepository;
use App\Repositories\UserRepository;
use App\Services\AuthService;
use OpenApi\Attributes as OA;
use RuntimeException;

class CommentController
{
	use JsonApi;

	private const MAX_CONTENT_LENGTH = 3000;

	public function __construct(
		private CommentRepository $comments,
		private NewsRepository $news,
		private UserRepository $users,
		private AuthService $auth,
		private RoleRepository $roles
	) {
	}

	/**
	 * Send back a page of approved comments of a published news post.
	 *
	 * @param int $newsId Id of the news post
	 * @return never
	 */
	#[OA\Get(
		path: '/api/news/{newsId}/comments',
		tags: ['Comments'],
		summary: 'Bình luận đã duyệt của bài viết',
		parameters: [
			new OA\Parameter(name: 'newsId', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
			new OA\Parameter(name: 'page', in: 'query', schema: new OA\Schema(type: 'integer', default: 1)),
			new OA\Parameter(name: 'limit', in: 'query', schema: new OA\Schema(type: 'integer', default: 10, maximum: 50)),
		],
		responses: [
			new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
				new OA\Property(property: 'success', type: 'boolean', example: true),
				new OA\Property(property: 'data', type: 'object', properties: [
					new OA\Property(property: 'items', type: 'array', items: new OA\Items(ref: '#/components/schemas/Comment')),
					new OA\Property(property: 'pagination', ref: '#/components/schemas/Pagination'),
				]),
			])),
			new OA\Response(response: 404, description: 'Không tìm thấy bài viết', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
		]
	)]
	#[Route('GET', '/api/news/{newsId}/comments')]
	public function index(int $newsId): never
	{
		try {
			$this->findPublishedPost($newsId);

			$page = filter_var($_GET['page'] ?? 1, FILTER_VALIDATE_INT);
			$limit = filter_var($_GET['limit'] ?? 10, FILTER_VALIDATE_INT);
			if ($page === false || $page < 1 || $limit === false || $limit < 1 || $limit > 50) {
				throw new RuntimeException('Page hoặc limit không hợp lệ.', 422);
			}

			$result = $this->comments->paginateApprovedByNewsId($newsId, $page, $limit);
			$total = $result['total'];
			$this->respond(200, true, 'OK', [
				'items' => array_map([$this, 'serialize'], $result['items']),
				'pagination' => [
					'page' => $page,
					'limit' => $limit,
					'totalItems' => $total,
					'totalPages' => (int) ceil($total / $limit),
				],
			]);
		} catch (RuntimeException $e) {
			$this->handleException($e);
		}
	}

	/**
	 * Submit a comment on a news post.
	 * Validates the user, post and content before publishing the comment.
	 *
	 * @param int $newsId The news' id to post comment on
	 * @return never
	 */
	#[OA\Post(
		path: '/api/news/{newsId}/comments',
		tags: ['Comments'],
		summary: 'Gửi bình luận cho bài viết',
		description: 'Cần đăng nhập. Bình luận mới được hiển thị ngay; admin vẫn có thể ẩn.',
		security: [['sessionCookie' => []]],
		parameters: [new OA\Parameter(name: 'newsId', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
		requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
			required: ['content'],
			properties: [new OA\Property(property: 'content', type: 'string', maxLength: 3000, example: 'Bài viết rất hữu ích, cảm ơn VESTA!')]
		)),
		responses: [
			new OA\Response(response: 201, description: 'Đã đăng bình luận', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
			new OA\Response(response: 401, description: 'Chưa đăng nhập', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
			new OA\Response(response: 404, description: 'Không tìm thấy bài viết', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
			new OA\Response(response: 422, description: 'Nội dung không hợp lệ', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
		]
	)]
	#[Route('POST', '/api/news/{newsId}/comments')]
	public function submit(int $newsId): never
	{
		try {
			$user = $this->auth->currentUser();
			if (!$user) {
				throw new RuntimeException('Vui lòng đăng nhập để bình luận.', 401);
			}
			$this->findPublishedPost($newsId);
			$content = trim((string) ($this->readJson()['content'] ?? ''));
			$length = mb_strlen($content);
			if ($length < 1 || $length > self::MAX_CONTENT_LENGTH) {
				throw new RuntimeException('Bình luận phải từ 1 đến ' . self::MAX_CONTENT_LENGTH . ' ký tự.', 422);
			}
			$id = $this->comments->create(new Comment($newsId, (int) $user['id'], $content, status: CommentStatus::APPROVED));
			$this->respond(201, true, 'Bình luận đã được đăng.', ['id' => $id]);
		} catch (RuntimeException $e) {
			$this->handleException($e);
		}
	}

	#[OA\Get(
		path: '/api/admin/comments',
		tags: ['Comments'],
		summary: 'Tất cả bình luận tin tức (admin)',
		security: [['sessionCookie' => []]],
		responses: [
			new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
				new OA\Property(property: 'success', type: 'boolean', example: true),
				new OA\Property(property: 'data', type: 'object', properties: [
					new OA\Property(property: 'items', type: 'array', items: new OA\Items(ref: '#/components/schemas/Comment')),
				]),
			])),
			new OA\Response(response: 401, description: 'Chưa đăng nhập'),
			new OA\Response(response: 403, description: 'Không có quyền'),
		]
	)]
	#[Route('GET', '/api/admin/comments')]
	public function adminIndex(): never
	{
		try {
			$this->requireAdmin();
			$this->respond(200, true, 'OK', ['items' => array_map([$this, 'serialize'], $this->comments->findAll())]);
		} catch (RuntimeException $e) {
			$this->handleException($e);
		}
	}

	#[OA\Patch(
		path: '/api/admin/comments/{id}/status',
		tags: ['Comments'],
		summary: 'Duyệt / ẩn / từ chối bình luận',
		security: [['sessionCookie' => []]],
		parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
		requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/ModerationStatusInput')),
		responses: [
			new OA\Response(response: 200, description: 'Đã cập nhật', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
			new OA\Response(response: 404, description: 'Không tìm thấy bình luận'),
			new OA\Response(response: 422, description: 'Trạng thái không hợp lệ'),
		]
	)]
	#[Route('PATCH', '/api/admin/comments/{id}/status')]
	public function updateStatus(int $id): never
	{
		try {
			$this->requireAdmin();
			if (!$this->comments->findById($id)) {
				throw new RuntimeException('Không tìm thấy bình luận.', 404);
			}
			$status = CommentStatus::tryFrom((string) ($this->readJson()['status'] ?? ''));
			if (!$status) {
				throw new RuntimeException('Trạng thái không hợp lệ.', 422);
			}
			$this->comments->updateStatus($id, $status);
			$this->respond(200, true, 'Đã cập nhật bình luận.');
		} catch (RuntimeException $e) {
			$this->handleException($e);
		}
	}

	#[OA\Delete(
		path: '/api/admin/comments/{id}',
		tags: ['Comments'],
		summary: 'Xóa bình luận',
		security: [['sessionCookie' => []]],
		parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
		responses: [
			new OA\Response(response: 200, description: 'Đã xóa', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
			new OA\Response(response: 404, description: 'Không tìm thấy bình luận'),
		]
	)]
	#[Route('DELETE', '/api/admin/comments/{id}')]
	public function destroy(int $id): never
	{
		try {
			$this->requireAdmin();
			if (!$this->comments->findById($id)) {
				throw new RuntimeException('Không tìm thấy bình luận.', 404);
			}
			$this->comments->delete($id);
			$this->respond(200, true, 'Đã xóa bình luận.');
		} catch (RuntimeException $e) {
			$this->handleException($e);
		}
	}

	private function findPublishedPost(int $newsId): void
	{
		$post = $this->news->findById($newsId);
		if (!$post
			|| $post->status !== NewsStatus::PUBLISHED
			|| !$post->publishedAt
			|| $post->publishedAt > date('Y-m-d H:i:s')) {
			throw new RuntimeException('Không tìm thấy bài viết.', 404);
		}
	}

	private function serialize(Comment $c): array
	{
		$user = $this->users->findById($c->userId);
		$post = $this->news->findById($c->newsId);
		return [
			'id' => $c->id,
			'postId' => $c->newsId,
			'postTitle' => $post?->title ?? 'Bài viết đã xóa',
			'postSlug' => $post?->slug,
			'name' => $user?->fullName ?? 'Người dùng',
			'content' => $c->content,
			'status' => $c->status->value,
			'date' => $c->createdAt,
		];
	}
}
