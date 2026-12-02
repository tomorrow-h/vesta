<?php

declare(strict_types=1);

namespace App\Services;

use App\Entities\ProductReview;
use App\Enums\CommentStatus;
use App\Enums\ProductStatus;
use App\Repositories\ProductRepository;
use App\Repositories\ProductReviewRepository;
use RuntimeException;

/** Đánh giá & bình luận sản phẩm: khách gửi, admin kiểm duyệt. */
class ProductReviewService
{
    public const MIN_RATING = 1;
    public const MAX_RATING = 5;
    public const MAX_CONTENT_LENGTH = 2000;
    private const MAX_LIMIT = 50;

    public function __construct(
        private ProductReviewRepository $reviews,
        private ProductRepository $products
    ) {
    }

    /** Danh sách đánh giá đã duyệt + thống kê sao của sản phẩm đang bán. */
    public function listPublic(int $productId, array $query, ?int $currentUserId = null): array
    {
        $this->assertPublishedProduct($productId);
        [$page, $limit] = $this->pagination($query, 10);

        $result = $this->reviews->paginateApprovedByProduct($productId, $page, $limit);
        $mine = $currentUserId ? $this->reviews->findByProductAndUser($productId, $currentUserId) : null;

        return [
            'items' => $result['items'],
            'summary' => $this->reviews->summaryForProduct($productId),
            'myReview' => $mine,
            'pagination' => $this->paginationMeta($page, $limit, $result['total']),
        ];
    }

    /**
     * Tạo mới hoặc cập nhật đánh giá của tài khoản hiện tại.
     * Đánh giá mới hiển thị ngay; đánh giá đã bị ẩn hoặc từ chối vẫn giữ trạng thái khi sửa.
     *
     * @return array{id: int, created: bool}
     */
    public function submit(int $productId, int $userId, array $data): array
    {
        $this->assertPublishedProduct($productId);

        $rating = filter_var($data['rating'] ?? null, FILTER_VALIDATE_INT);
        $content = trim((string) ($data['content'] ?? ''));
        $errors = [];
        if ($rating === false || $rating < self::MIN_RATING || $rating > self::MAX_RATING) {
            $errors['rating'] = 'Vui lòng chọn từ 1 đến 5 sao.';
        }
        $length = mb_strlen($content);
        if ($length < 1 || $length > self::MAX_CONTENT_LENGTH) {
            $errors['content'] = 'Nội dung đánh giá phải từ 1 đến ' . self::MAX_CONTENT_LENGTH . ' ký tự.';
        }
        if ($errors) {
            throw new ValidationException($errors);
        }

        $existing = $this->reviews->findByProductAndUser($productId, $userId);
        if ($existing) {
            $existing->rating = $rating;
            $existing->content = $content;
            if ($existing->status !== CommentStatus::HIDDEN && $existing->status !== CommentStatus::REJECTED) {
                $existing->status = CommentStatus::APPROVED;
            }
            $this->reviews->update($existing);

            return ['id' => (int) $existing->id, 'created' => false];
        }

        $id = $this->reviews->create(new ProductReview($productId, $userId, $rating, $content, status: CommentStatus::APPROVED));

        return ['id' => $id, 'created' => true];
    }

    public function listForAdmin(array $query): array
    {
        [$page, $limit] = $this->pagination($query, 10);

        $status = null;
        if (($query['status'] ?? '') !== '') {
            $status = CommentStatus::tryFrom((string) $query['status'])
                ?? throw new RuntimeException('Trạng thái không hợp lệ.', 422);
        }
        $rating = null;
        if (($query['rating'] ?? '') !== '') {
            $rating = filter_var($query['rating'], FILTER_VALIDATE_INT);
            if ($rating === false || $rating < self::MIN_RATING || $rating > self::MAX_RATING) {
                throw new RuntimeException('Số sao phải từ 1 đến 5.', 422);
            }
        }
        $search = mb_substr(trim((string) ($query['search'] ?? '')), 0, 100);

        $result = $this->reviews->paginateForAdmin($page, $limit, $status, $rating, $search);

        return [
            'items' => $result['items'],
            'counts' => $this->reviews->countByStatus(),
            'pagination' => $this->paginationMeta($page, $limit, $result['total']),
        ];
    }

    public function updateStatus(int $id, mixed $status): void
    {
        $this->findOrFail($id);
        $value = CommentStatus::tryFrom((string) $status)
            ?? throw new RuntimeException('Trạng thái không hợp lệ.', 422);
        $this->reviews->updateStatus($id, $value);
    }

    public function delete(int $id): void
    {
        $this->findOrFail($id);
        $this->reviews->delete($id);
    }

    private function findOrFail(int $id): ProductReview
    {
        return $this->reviews->findById($id)
            ?? throw new RuntimeException('Không tìm thấy đánh giá.', 404);
    }

    private function assertPublishedProduct(int $productId): void
    {
        $product = $this->products->findById($productId);
        if (!$product || $product->status !== ProductStatus::PUBLISHED) {
            throw new RuntimeException('Không tìm thấy sản phẩm.', 404);
        }
    }

    /** @return array{0: int, 1: int} */
    private function pagination(array $query, int $defaultLimit): array
    {
        $page = filter_var($query['page'] ?? 1, FILTER_VALIDATE_INT);
        $limit = filter_var($query['limit'] ?? $defaultLimit, FILTER_VALIDATE_INT);
        if ($page === false || $page < 1) {
            throw new RuntimeException('Page phải là số nguyên lớn hơn 0.', 422);
        }
        if ($limit === false || $limit < 1 || $limit > self::MAX_LIMIT) {
            throw new RuntimeException('Limit phải từ 1 đến ' . self::MAX_LIMIT . '.', 422);
        }

        return [$page, $limit];
    }

    private function paginationMeta(int $page, int $limit, int $total): array
    {
        return [
            'page' => $page,
            'limit' => $limit,
            'totalItems' => $total,
            'totalPages' => (int) ceil($total / $limit),
        ];
    }
}
