<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Controllers\Concerns\JsonApi;
use App\Entities\ProductReview;
use App\Repositories\RoleRepository;
use App\Routing\Route;
use App\Services\AuthService;
use App\Services\ProductReviewService;
use OpenApi\Attributes as OA;
use RuntimeException;

class ProductReviewController
{
    use JsonApi;

    public function __construct(
        private ProductReviewService $reviews,
        private AuthService $auth,
        private RoleRepository $roles
    ) {
    }

    #[OA\Get(
        path: '/api/products/{productId}/reviews',
        tags: ['Product Reviews'],
        summary: 'Đánh giá đã duyệt của sản phẩm',
        description: 'Trả về danh sách đánh giá đã duyệt, điểm trung bình, phân bố số sao và đánh giá của tài khoản đang đăng nhập (nếu có).',
        parameters: [
            new OA\Parameter(name: 'productId', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
            new OA\Parameter(name: 'page', in: 'query', schema: new OA\Schema(type: 'integer', default: 1)),
            new OA\Parameter(name: 'limit', in: 'query', schema: new OA\Schema(type: 'integer', default: 10, maximum: 50)),
        ],
        responses: [
            new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
                new OA\Property(property: 'success', type: 'boolean', example: true),
                new OA\Property(property: 'message', type: 'string', example: 'OK'),
                new OA\Property(property: 'data', type: 'object', properties: [
                    new OA\Property(property: 'items', type: 'array', items: new OA\Items(ref: '#/components/schemas/ProductReview')),
                    new OA\Property(property: 'summary', ref: '#/components/schemas/ReviewSummary'),
                    new OA\Property(property: 'myReview', ref: '#/components/schemas/ProductReview', nullable: true),
                    new OA\Property(property: 'pagination', ref: '#/components/schemas/Pagination'),
                ]),
            ])),
            new OA\Response(response: 404, description: 'Không tìm thấy sản phẩm', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    #[Route('GET', '/api/products/{productId}/reviews')]
    public function index(int $productId): never
    {
        try {
            $user = $this->auth->currentUser();
            $result = $this->reviews->listPublic($productId, $_GET, $user ? (int) $user['id'] : null);
            $result['items'] = array_map([$this, 'serializeRow'], $result['items']);
            $result['myReview'] = $result['myReview'] ? $this->serialize($result['myReview']) : null;
            $this->respond(200, true, 'OK', $result);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Post(
        path: '/api/products/{productId}/reviews',
        tags: ['Product Reviews'],
        summary: 'Gửi hoặc cập nhật đánh giá sản phẩm',
        description: 'Cần đăng nhập. Đánh giá mới hiển thị ngay. Mỗi tài khoản có một đánh giá cho mỗi sản phẩm; chỉnh sửa không tự bỏ trạng thái ẩn do admin đặt.',
        security: [['sessionCookie' => []]],
        parameters: [new OA\Parameter(name: 'productId', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(
            required: ['rating', 'content'],
            properties: [
                new OA\Property(property: 'rating', type: 'integer', minimum: 1, maximum: 5, example: 5),
                new OA\Property(property: 'content', type: 'string', maxLength: 2000, example: 'Sofa êm, màu đẹp như hình.'),
            ]
        )),
        responses: [
            new OA\Response(response: 201, description: 'Đã đăng đánh giá', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
            new OA\Response(response: 200, description: 'Đã cập nhật đánh giá', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
            new OA\Response(response: 401, description: 'Chưa đăng nhập', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 404, description: 'Không tìm thấy sản phẩm', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
            new OA\Response(response: 422, description: 'Dữ liệu không hợp lệ', content: new OA\JsonContent(ref: '#/components/schemas/ApiError')),
        ]
    )]
    #[Route('POST', '/api/products/{productId}/reviews')]
    public function submit(int $productId): never
    {
        try {
            $user = $this->auth->currentUser();
            if (!$user) {
                throw new RuntimeException('Vui lòng đăng nhập để đánh giá sản phẩm.', 401);
            }
            $result = $this->reviews->submit($productId, (int) $user['id'], $this->readJson());
            $this->respond(
                $result['created'] ? 201 : 200,
                true,
                $result['created']
                    ? 'Cảm ơn bạn! Đánh giá đã được đăng.'
                    : 'Đã cập nhật đánh giá.',
                ['id' => $result['id']]
            );
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Get(
        path: '/api/admin/product-reviews',
        tags: ['Product Reviews'],
        summary: 'Danh sách đánh giá sản phẩm (admin)',
        security: [['sessionCookie' => []]],
        parameters: [
            new OA\Parameter(name: 'page', in: 'query', schema: new OA\Schema(type: 'integer', default: 1)),
            new OA\Parameter(name: 'limit', in: 'query', schema: new OA\Schema(type: 'integer', default: 10, maximum: 50)),
            new OA\Parameter(name: 'status', in: 'query', schema: new OA\Schema(type: 'string', enum: ['pending', 'approved', 'hidden', 'rejected'])),
            new OA\Parameter(name: 'rating', in: 'query', schema: new OA\Schema(type: 'integer', minimum: 1, maximum: 5)),
            new OA\Parameter(name: 'search', in: 'query', description: 'Tìm theo nội dung, người gửi, tên sản phẩm', schema: new OA\Schema(type: 'string')),
        ],
        responses: [
            new OA\Response(response: 200, description: 'OK', content: new OA\JsonContent(properties: [
                new OA\Property(property: 'success', type: 'boolean', example: true),
                new OA\Property(property: 'data', type: 'object', properties: [
                    new OA\Property(property: 'items', type: 'array', items: new OA\Items(ref: '#/components/schemas/ProductReview')),
                    new OA\Property(property: 'counts', type: 'object', example: ['pending' => 3, 'approved' => 10, 'hidden' => 0, 'rejected' => 1]),
                    new OA\Property(property: 'pagination', ref: '#/components/schemas/Pagination'),
                ]),
            ])),
            new OA\Response(response: 401, description: 'Chưa đăng nhập'),
            new OA\Response(response: 403, description: 'Không có quyền'),
        ]
    )]
    #[Route('GET', '/api/admin/product-reviews')]
    public function adminIndex(): never
    {
        try {
            $this->requireAdmin();
            $result = $this->reviews->listForAdmin($_GET);
            $result['items'] = array_map([$this, 'serializeRow'], $result['items']);
            $this->respond(200, true, 'OK', $result);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Patch(
        path: '/api/admin/product-reviews/{id}/status',
        tags: ['Product Reviews'],
        summary: 'Duyệt / ẩn / từ chối đánh giá',
        security: [['sessionCookie' => []]],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        requestBody: new OA\RequestBody(required: true, content: new OA\JsonContent(ref: '#/components/schemas/ModerationStatusInput')),
        responses: [
            new OA\Response(response: 200, description: 'Đã cập nhật', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
            new OA\Response(response: 404, description: 'Không tìm thấy'),
            new OA\Response(response: 422, description: 'Trạng thái không hợp lệ'),
        ]
    )]
    #[Route('PATCH', '/api/admin/product-reviews/{id}/status')]
    public function updateStatus(int $id): never
    {
        try {
            $this->requireAdmin();
            $this->reviews->updateStatus($id, $this->readJson()['status'] ?? '');
            $this->respond(200, true, 'Đã cập nhật đánh giá.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    #[OA\Delete(
        path: '/api/admin/product-reviews/{id}',
        tags: ['Product Reviews'],
        summary: 'Xóa đánh giá',
        security: [['sessionCookie' => []]],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Đã xóa', content: new OA\JsonContent(ref: '#/components/schemas/ApiMessage')),
            new OA\Response(response: 404, description: 'Không tìm thấy'),
        ]
    )]
    #[Route('DELETE', '/api/admin/product-reviews/{id}')]
    public function destroy(int $id): never
    {
        try {
            $this->requireAdmin();
            $this->reviews->delete($id);
            $this->respond(200, true, 'Đã xóa đánh giá.');
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }

    private function serializeRow(array $row): array
    {
        return $this->serialize($row['review']) + [
            'name' => $row['userName'] ?? 'Người dùng',
            'productName' => $row['productName'] ?? 'Sản phẩm đã xóa',
            'productSlug' => $row['productSlug'],
        ];
    }

    private function serialize(ProductReview $review): array
    {
        return [
            'id' => $review->id,
            'productId' => $review->productId,
            'userId' => $review->userId,
            'rating' => $review->rating,
            'content' => $review->content,
            'status' => $review->status->value,
            'date' => $review->createdAt,
            'updatedAt' => $review->updatedAt,
        ];
    }
}
