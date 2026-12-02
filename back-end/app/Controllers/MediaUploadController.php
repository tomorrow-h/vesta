<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Controllers\Concerns\JsonApi;
use App\Repositories\RoleRepository;
use App\Routing\Route;
use App\Services\AuthService;
use App\Services\CloudinaryService;
use OpenApi\Attributes as OA;
use RuntimeException;

class MediaUploadController
{
    use JsonApi;

    public function __construct(
        private CloudinaryService $cloudinary,
        private AuthService $auth,
        private RoleRepository $roles
    ) {}

    #[Route('POST', '/api/admin/uploads/image')]
    #[OA\Post(
        path: '/api/admin/uploads/image',
        tags: ['Media'],
        summary: 'Upload an image for news or homepage content',
        security: [['bearerAuth' => []]],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\MediaType(
                mediaType: 'multipart/form-data',
                schema: new OA\Schema(
                    required: ['image', 'kind'],
                    properties: [
                        new OA\Property(property: 'image', type: 'string', format: 'binary'),
                        new OA\Property(property: 'kind', type: 'string', enum: ['news', 'homepage']),
                    ]
                )
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Image uploaded successfully'),
            new OA\Response(response: 401, description: 'Authentication required'),
            new OA\Response(response: 403, description: 'Administrator access required'),
            new OA\Response(response: 422, description: 'Invalid image or target'),
        ]
    )]
    /**
     * Upload a news cover or homepage banner to Cloudinary.
     *
     * @return never Sends the uploaded image URL and terminates the request.
     */
    public function uploadImage(): never
    {
        try {
            $this->requireAdmin();

            $folder = match ($_POST['kind'] ?? '') {
                'news' => 'news',
                'homepage' => 'pages/homepage',
                default => null,
            };

            if ($folder === null || !isset($_FILES['image']) || !is_array($_FILES['image'])) {
                $this->respond(422, false, 'Vui lòng chọn ảnh và loại nội dung hợp lệ.');
            }

            $image = $this->cloudinary->uploadImage($_FILES['image'], $folder);

            $this->respond(201, true, 'Đã tải ảnh lên.', $image);
        } catch (RuntimeException $e) {
            $this->handleException($e);
        }
    }
}
