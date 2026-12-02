<?php

declare(strict_types=1);

namespace App\OpenApi;

use OpenApi\Attributes as OA;

/**
 * Các schema dùng chung cho Swagger của Home (page contents), News, Comment,
 * Contact và Product Review. Chỉ chứa khai báo tài liệu, không có logic.
 */
#[OA\Tag(name: 'Home', description: 'Nội dung trang chủ và thông tin liên hệ (page contents)')]
#[OA\Tag(name: 'News', description: 'Tin tức công khai và quản trị bài viết')]
#[OA\Tag(name: 'News Categories', description: 'Danh mục tin tức')]
#[OA\Tag(name: 'Comments', description: 'Bình luận tin tức và kiểm duyệt')]
#[OA\Tag(name: 'Product Reviews', description: 'Đánh giá và bình luận sản phẩm')]
#[OA\Tag(name: 'Contact', description: 'Form liên hệ và quản lý yêu cầu liên hệ')]
#[OA\Schema(
    schema: 'ApiMessage',
    properties: [
        new OA\Property(property: 'success', type: 'boolean', example: true),
        new OA\Property(property: 'message', type: 'string', example: 'OK'),
        new OA\Property(property: 'data', type: 'object'),
    ]
)]
#[OA\Schema(
    schema: 'ApiError',
    properties: [
        new OA\Property(property: 'success', type: 'boolean', example: false),
        new OA\Property(property: 'message', type: 'string', example: 'Dữ liệu không hợp lệ.'),
        new OA\Property(
            property: 'data',
            type: 'object',
            properties: [new OA\Property(property: 'errors', type: 'object', example: ['content' => 'Vui lòng nhập nội dung.'])]
        ),
    ]
)]
#[OA\Schema(
    schema: 'Pagination',
    properties: [
        new OA\Property(property: 'page', type: 'integer', example: 1),
        new OA\Property(property: 'limit', type: 'integer', example: 10),
        new OA\Property(property: 'totalItems', type: 'integer', example: 24),
        new OA\Property(property: 'totalPages', type: 'integer', example: 3),
    ]
)]
#[OA\Schema(
    schema: 'PageContent',
    properties: [
        new OA\Property(property: 'pageKey', type: 'string', enum: ['home_banner', 'home_intro', 'home_banner_en', 'home_intro_en', 'home_cta', 'contact_info', 'site_info'], example: 'home_banner'),
        new OA\Property(property: 'title', type: 'string', example: 'Nội thất cho tổ ấm của bạn'),
        new OA\Property(property: 'content', type: 'string', description: 'Văn bản; với contact_info/site_info là chuỗi JSON', example: 'Thiết kế gỗ tự nhiên cho mọi không gian.'),
        new OA\Property(property: 'imagePath', type: 'string', nullable: true, example: 'https://res.cloudinary.com/demo/image/upload/banner.jpg'),
        new OA\Property(property: 'metaTitle', type: 'string', nullable: true),
        new OA\Property(property: 'metaDescription', type: 'string', nullable: true),
        new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published']),
    ]
)]
#[OA\Schema(
    schema: 'PageContentInput',
    required: ['title'],
    properties: [
        new OA\Property(property: 'title', type: 'string', maxLength: 250, example: 'Nội thất cho tổ ấm của bạn'),
        new OA\Property(property: 'content', type: 'string', example: 'Thiết kế gỗ tự nhiên cho mọi không gian.'),
        new OA\Property(property: 'image_path', type: 'string', example: 'https://res.cloudinary.com/demo/image/upload/banner.jpg'),
        new OA\Property(property: 'meta_title', type: 'string', maxLength: 255),
        new OA\Property(property: 'meta_description', type: 'string', maxLength: 500),
        new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], default: 'published'),
    ]
)]
#[OA\Schema(
    schema: 'News',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 1),
        new OA\Property(property: 'title', type: 'string', example: '5 cách chọn sofa cho phòng khách nhỏ'),
        new OA\Property(property: 'slug', type: 'string', example: '5-cach-chon-sofa-cho-phong-khach-nho'),
        new OA\Property(property: 'categoryId', type: 'integer', nullable: true, example: 1),
        new OA\Property(property: 'summary', type: 'string', nullable: true),
        new OA\Property(property: 'content', type: 'string'),
        new OA\Property(property: 'thumbnailImage', type: 'string', nullable: true),
        new OA\Property(property: 'metaTitle', type: 'string', nullable: true),
        new OA\Property(property: 'metaDescription', type: 'string', nullable: true),
        new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published', 'archived']),
        new OA\Property(property: 'publishedAt', type: 'string', format: 'date-time', nullable: true),
        new OA\Property(property: 'createdAt', type: 'string', format: 'date-time'),
    ]
)]
#[OA\Schema(
    schema: 'NewsInput',
    required: ['title', 'slug', 'content'],
    properties: [
        new OA\Property(property: 'title', type: 'string', maxLength: 250, example: '5 cách chọn sofa cho phòng khách nhỏ'),
        new OA\Property(property: 'slug', type: 'string', maxLength: 280, pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$', example: '5-cach-chon-sofa-cho-phong-khach-nho'),
        new OA\Property(property: 'categoryId', type: 'integer', nullable: true, example: 1),
        new OA\Property(property: 'summary', type: 'string', maxLength: 1000),
        new OA\Property(property: 'content', type: 'string', example: 'Đoạn 1...\n\nĐoạn 2...'),
        new OA\Property(property: 'thumbnailImage', type: 'string', maxLength: 500, example: 'https://res.cloudinary.com/demo/image/upload/news.jpg'),
        new OA\Property(property: 'metaTitle', type: 'string', maxLength: 255),
        new OA\Property(property: 'metaDescription', type: 'string', maxLength: 500),
        new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published', 'archived'], default: 'draft'),
    ]
)]
#[OA\Schema(
    schema: 'NewsCategory',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 1),
        new OA\Property(property: 'name', type: 'string', example: 'Cảm hứng thiết kế'),
        new OA\Property(property: 'slug', type: 'string', example: 'cam-hung-thiet-ke'),
        new OA\Property(property: 'description', type: 'string', nullable: true),
        new OA\Property(property: 'sortOrder', type: 'integer', example: 0),
        new OA\Property(property: 'status', type: 'string', enum: ['active', 'inactive']),
    ]
)]
#[OA\Schema(
    schema: 'NewsCategoryInput',
    required: ['name', 'slug'],
    properties: [
        new OA\Property(property: 'name', type: 'string', maxLength: 150, example: 'Cảm hứng thiết kế'),
        new OA\Property(property: 'slug', type: 'string', maxLength: 180, example: 'cam-hung-thiet-ke'),
        new OA\Property(property: 'description', type: 'string'),
        new OA\Property(property: 'sortOrder', type: 'integer', example: 0),
        new OA\Property(property: 'status', type: 'string', enum: ['active', 'inactive'], default: 'active'),
    ]
)]
#[OA\Schema(
    schema: 'Comment',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 1),
        new OA\Property(property: 'postId', type: 'integer', example: 1),
        new OA\Property(property: 'postTitle', type: 'string', example: '5 cách chọn sofa cho phòng khách nhỏ'),
        new OA\Property(property: 'name', type: 'string', example: 'Nguyễn Văn A'),
        new OA\Property(property: 'content', type: 'string', example: 'Bài viết rất hữu ích!'),
        new OA\Property(property: 'status', type: 'string', enum: ['pending', 'approved', 'hidden', 'rejected']),
        new OA\Property(property: 'date', type: 'string', format: 'date-time'),
    ]
)]
#[OA\Schema(
    schema: 'ModerationStatusInput',
    required: ['status'],
    properties: [new OA\Property(property: 'status', type: 'string', enum: ['pending', 'approved', 'hidden', 'rejected'], example: 'approved')]
)]
#[OA\Schema(
    schema: 'ProductReview',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 1),
        new OA\Property(property: 'productId', type: 'integer', example: 3),
        new OA\Property(property: 'productName', type: 'string', example: 'Sofa Góc L Premium Beige'),
        new OA\Property(property: 'userId', type: 'integer', example: 5),
        new OA\Property(property: 'name', type: 'string', example: 'Trần Thị B'),
        new OA\Property(property: 'rating', type: 'integer', minimum: 1, maximum: 5, example: 5),
        new OA\Property(property: 'content', type: 'string', example: 'Sofa êm, giao hàng nhanh.'),
        new OA\Property(property: 'status', type: 'string', enum: ['pending', 'approved', 'hidden', 'rejected']),
        new OA\Property(property: 'date', type: 'string', format: 'date-time'),
        new OA\Property(property: 'updatedAt', type: 'string', format: 'date-time'),
    ]
)]
#[OA\Schema(
    schema: 'ReviewSummary',
    properties: [
        new OA\Property(property: 'average', type: 'number', format: 'float', example: 4.5),
        new OA\Property(property: 'total', type: 'integer', example: 12),
        new OA\Property(property: 'distribution', type: 'object', example: ['5' => 8, '4' => 3, '3' => 1, '2' => 0, '1' => 0]),
    ]
)]
#[OA\Schema(
    schema: 'ContactMessage',
    properties: [
        new OA\Property(property: 'id', type: 'integer', example: 1),
        new OA\Property(property: 'fullName', type: 'string', example: 'Nguyễn Văn A'),
        new OA\Property(property: 'email', type: 'string', format: 'email'),
        new OA\Property(property: 'phone', type: 'string', nullable: true),
        new OA\Property(property: 'subject', type: 'string'),
        new OA\Property(property: 'message', type: 'string'),
        new OA\Property(property: 'status', type: 'string', enum: ['unread', 'read', 'replied', 'archived']),
        new OA\Property(property: 'adminReply', type: 'string', nullable: true),
        new OA\Property(property: 'repliedBy', type: 'integer', nullable: true),
        new OA\Property(property: 'repliedAt', type: 'string', format: 'date-time', nullable: true),
        new OA\Property(property: 'createdAt', type: 'string', format: 'date-time'),
        new OA\Property(property: 'updatedAt', type: 'string', format: 'date-time'),
    ]
)]
final class Schemas
{
}
