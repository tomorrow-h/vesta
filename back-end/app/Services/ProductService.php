<?php

namespace App\Services;

use App\Entities\Product;
use App\Entities\ProductImage;
use App\Enums\ProductStatus;
use App\Repositories\ProductRepository;
use App\Repositories\ProductImageRepository;
use App\Services\CloudinaryService;
use RuntimeException;
use Throwable;

class ProductService
{
    public function __construct(
        private ProductRepository $products,
        private ProductImageRepository $images,
        private CloudinaryService $cloudinary,
        private CategoryAttributeService $categoryAttributes
    ) {
    }

    public function getPublicProducts(array $filters, int $page, int $limit): array
    {
        $result = $this->products->findAll(
            $filters,
            $page,
            $limit,
            true
        );
        $result['categoryCounts'] = $this->products->publicCategoryCounts();
        return $result;
    }

    public function getAdminProducts(array $filters, int $page, int $limit): array
    {
        return $this->products->findAll(
            $filters,
            $page,
            $limit,
            false
        );
    }

    public function getProductDetail(int $id, bool $admin = false): array
    {
        $product = $this->products->findById($id);

        if (!$product) {
            throw new RuntimeException('Không tìm thấy sản phẩm.', 404);
        }

        if (!$admin && $product->status !== ProductStatus::PUBLISHED) {
            throw new RuntimeException('Không tìm thấy sản phẩm.', 404);
        }

        return [
            'product' => $product,
            'images' => $this->images->findByProductId($id),
            'specifications' => $this->categoryAttributes->getProductSpecifications($id),
        ];
    }

    public function create(array $data, array $files, int $adminId): int
    {
        $thumbnail = $files['thumbnail'] ?? null;

        if (!$thumbnail || $thumbnail['error'] === UPLOAD_ERR_NO_FILE) {
            throw new RuntimeException('Vui lòng chọn ảnh đại diện.', 422);
        }

        $name = trim((string) ($data['name'] ?? ''));
        $slug = trim((string) ($data['slug'] ?? ''));
        $sku = trim((string) ($data['sku'] ?? ''));
        $price = trim((string) ($data['price'] ?? ''));

        $categoryId = isset($data['category_id']) && $data['category_id'] !== ''
            ? (int) $data['category_id']
            : null;

        $this->validateProductData(
            $name,
            $slug,
            $sku,
            $price,
            $data['stock_quantity'] ?? null
        );

        if ($slug === '') {
            $slug = $this->generateSlug($name);
        }

        if ($this->products->existsBySlug($slug)) {
            throw new RuntimeException('Slug sản phẩm đã tồn tại.', 409);
        }

        if ($sku !== '' && $this->products->existsBySku($sku)) {
            throw new RuntimeException('SKU sản phẩm đã tồn tại.', 409);
        }

        $status = $this->parseStatus($data['status'] ?? 'draft');

        $uploadedThumbnail = null;
        $uploadedImages = [];

        try {
            // Upload thumbnail lên Cloudinary
            $uploadedThumbnail = $this->uploadImage(
                $thumbnail,
                'products/thumbnails'
            );

            $product = new Product(
                name: $name,
                slug: $slug,
                price: $price,
                categoryId: $categoryId,
                sku: $sku !== '' ? $sku : null,
                shortDescription: $this->nullableString($data['short_description'] ?? null),
                description: $this->nullableString($data['description'] ?? null),
                stockQuantity: (int) $data['stock_quantity'],
                thumbnailImage: $uploadedThumbnail['url'],
                thumbnailPublicId: $uploadedThumbnail['publicId'],
                status: $status
            );

            $product->createdBy = $adminId;
            $product->updatedBy = $adminId;

            $this->products->getConnection()->beginTransaction();

            $productId = $this->products->create($product);

            // Lưu thông số động trong cùng transaction với sản phẩm.
            $this->categoryAttributes->syncProductSpecifications(
                $productId,
                $categoryId,
                $data['specifications'] ?? []
            );

            // Upload gallery images
            foreach ($this->normalizeFiles($files['images'] ?? null) as $index => $file) {
                $imageUpload = $this->uploadImage(
                    $file,
                    'products/gallery'
                );

                $uploadedImages[] = $imageUpload;

                $this->images->create(
                    new ProductImage(
                        productId: $productId,
                        imagePath: $imageUpload['url'],
                        cloudinaryPublicId: $imageUpload['publicId'],
                        sortOrder: $index
                    )
                );
            }

            $this->products->getConnection()->commit();

            return $productId;

        } catch (Throwable $e) {
            if ($this->products->getConnection()->inTransaction()) {
                $this->products->getConnection()->rollBack();
            }

            // Xóa thumbnail đã upload nếu database thất bại
            if ($uploadedThumbnail) {
                $this->deleteUploadedImage(
                    $uploadedThumbnail['publicId']
                );
            }

            // Xóa gallery images đã upload nếu database thất bại
            foreach ($uploadedImages as $image) {
                $this->deleteUploadedImage(
                    $image['publicId']
                );
            }

            throw $e;
        }
    }

    public function update(int $id, array $data, int $adminId): void
    {
        $product = $this->products->findById($id);

        if (!$product) {
            throw new RuntimeException('Không tìm thấy sản phẩm.', 404);
        }

        $name = trim((string) ($data['name'] ?? $product->name));
        $slug = trim((string) ($data['slug'] ?? $product->slug));
        $sku = trim((string) ($data['sku'] ?? $product->sku));
        $price = trim((string) ($data['price'] ?? $product->price));

        $stockQuantity = $data['stock_quantity'] ?? $product->stockQuantity;

        $this->validateProductData(
            $name,
            $slug,
            $sku,
            $price,
            $stockQuantity
        );

        if ($this->products->existsBySlug($slug, $id)) {
            throw new RuntimeException('Slug sản phẩm đã tồn tại.', 409);
        }

        if ($sku !== '' && $this->products->existsBySku($sku, $id)) {
            throw new RuntimeException('SKU sản phẩm đã tồn tại.', 409);
        }

        $oldCategoryId = $product->categoryId;

        $product->name = $name;
        $product->slug = $slug;
        $product->sku = $sku !== '' ? $sku : null;
        $product->price = $price;
        if (array_key_exists('category_id', $data)) {
            if ($data['category_id'] === null || $data['category_id'] === '') {
                $product->categoryId = null;
            } else {
                $newCategoryId = filter_var(
                    $data['category_id'],
                    FILTER_VALIDATE_INT
                );
                if ($newCategoryId === false || $newCategoryId <= 0) {
                    throw new RuntimeException('category_id không hợp lệ.', 422);
                }
                $product->categoryId = (int) $newCategoryId;
            }
        }
        $product->shortDescription = array_key_exists('short_description', $data)
            ? $this->nullableString($data['short_description'])
            : $product->shortDescription;
        $product->description = array_key_exists('description', $data)
            ? $this->nullableString($data['description'])
            : $product->description;
        $product->stockQuantity = (int) $stockQuantity;

        if (isset($data['status'])) {
            $product->status = $this->parseStatus($data['status']);
        }

        $product->updatedBy = $adminId;

        $categoryChanged = $product->categoryId !== $oldCategoryId;
        $connection = $this->products->getConnection();

        try {
            $connection->beginTransaction();
            $this->products->update($product);

            if (array_key_exists('specifications', $data) || $categoryChanged) {
                $this->categoryAttributes->syncProductSpecifications(
                    $id,
                    $product->categoryId,
                    $data['specifications'] ?? []
                );
            }

            $connection->commit();
        } catch (Throwable $e) {
            if ($connection->inTransaction()) {
                $connection->rollBack();
            }
            throw $e;
        }
    }

    public function updateThumbnail(int $id, array $file): void
    {
        $product = $this->products->findById($id);

        if (!$product) {
            throw new RuntimeException('Không tìm thấy sản phẩm.', 404);
        }

        $newImage = $this->uploadImage(
            $file,
            'products/thumbnails'
        );

        try {
            $this->products->updateThumbnail(
                $id,
                $newImage['url'],
                $newImage['publicId']
            );
        } catch (Throwable $e) {
            try {
                $this->deleteUploadedImage($newImage['publicId']);
            } catch (Throwable $cleanupError) {
                error_log($cleanupError->getMessage());
            }

            throw $e;
        }

        // Xóa thumbnail cũ sau khi database cập nhật thành công.
        if (
            !empty($product->thumbnailPublicId)
            && $product->thumbnailPublicId !== $newImage['publicId']
        ) {
            try {
                $this->deleteUploadedImage($product->thumbnailPublicId);
            } catch (Throwable $e) {
                error_log(
                    '[ProductService::updateThumbnail] '
                    . $e->getMessage()
                );
            }
        }
    }

    public function addImages(int $id, array $files): array
    {
        if (!$this->products->findById($id)) {
            throw new RuntimeException('Không tìm thấy sản phẩm.', 404);
        }

        $normalizedFiles = $this->normalizeFiles($files);

        if (empty($normalizedFiles)) {
            throw new RuntimeException('Vui lòng chọn ít nhất một ảnh.', 422);
        }

        $existingImages = $this->images->findByProductId($id);
        $sortOrder = count($existingImages);

        $uploadedImages = [];
        $connection = $this->products->getConnection();

        try {
            $connection->beginTransaction();

            foreach ($normalizedFiles as $file) {
                $imageUpload = $this->uploadImage(
                    $file,
                    'products/gallery'
                );

                $uploadedImages[] = $imageUpload;

                $this->images->create(
                    new ProductImage(
                        productId: $id,
                        imagePath: $imageUpload['url'],
                        cloudinaryPublicId: $imageUpload['publicId'],
                        sortOrder: $sortOrder++
                    )
                );
            }

            $connection->commit();

            return $this->images->findByProductId($id);

        } catch (Throwable $e) {
            if ($connection->inTransaction()) {
                $connection->rollBack();
            }

            foreach ($uploadedImages as $image) {
                try {
                    $this->deleteUploadedImage($image['publicId'] ?? null);
                } catch (Throwable $cleanupError) {
                    error_log(
                        '[ProductService::addImages] Cleanup failed: '
                        . $cleanupError->getMessage()
                    );
                }
            }

            throw $e;
        }
    }

    public function deleteImage(int $productId, int $imageId): void
    {
        if (!$this->products->findById($productId)) {
            throw new RuntimeException('Không tìm thấy sản phẩm.', 404);
        }

        $images = $this->images->findByProductId($productId);
        $target = null;

        foreach ($images as $image) {
            if ($image->id === $imageId) {
                $target = $image;
                break;
            }
        }

        if (!$target) {
            throw new RuntimeException('Không tìm thấy ảnh sản phẩm.', 404);
        }

        $this->images->delete($imageId);

        try {
            $this->deleteUploadedImage(
                $target->cloudinaryPublicId ?? null
            );
        } catch (Throwable $e) {
            error_log(
                '[ProductService::deleteImage] Cloudinary deletion failed: '
                . $e->getMessage()
            );
        }
    }

    public function delete(int $id): void
    {
        $product = $this->products->findById($id);

        if (!$product) {
            throw new RuntimeException('Không tìm thấy sản phẩm.', 404);
        }

        $productImages = $this->images->findByProductId($id);

        $publicIds = [];

        if (!empty($product->thumbnailPublicId)) {
            $publicIds[] = $product->thumbnailPublicId;
        }

        foreach ($productImages as $image) {
            if (!empty($image->cloudinaryPublicId)) {
                $publicIds[] = $image->cloudinaryPublicId;
            }
        }

        $connection = $this->products->getConnection();

        try {
            $connection->beginTransaction();

            $this->images->deleteByProductId($id);
            $this->products->delete($id);

            $connection->commit();

        } catch (Throwable $e) {
            if ($connection->inTransaction()) {
                $connection->rollBack();
            }

            throw $e;
        }

        foreach ($publicIds as $publicId) {
            try {
                $this->deleteUploadedImage($publicId);
            } catch (Throwable $e) {
                error_log(
                    '[ProductService::delete] Cloudinary deletion failed: '
                    . $publicId . ' - ' . $e->getMessage()
                );
            }
        }
    }

    private function validateProductData(
        string $name,
        string $slug,
        string $sku,
        string $price,
        mixed $stockQuantity
    ): void {
        if ($name === '') {
            throw new RuntimeException('Vui lòng nhập tên sản phẩm.', 422);
        }

        if ($slug !== '' && !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug)) {
            throw new RuntimeException('Slug không hợp lệ.', 422);
        }

        if (!preg_match('/^\d+(?:\.\d{1,2})?$/', $price)) {
            throw new RuntimeException('Giá sản phẩm không hợp lệ.', 422);
        }

        if ((float) $price < 0) {
            throw new RuntimeException('Giá sản phẩm không được âm.', 422);
        }

        if (filter_var($stockQuantity, FILTER_VALIDATE_INT) === false
            || (int) $stockQuantity < 0
        ) {
            throw new RuntimeException('Số lượng tồn kho không hợp lệ.', 422);
        }
    }

    private function parseStatus(string $status): ProductStatus
    {
        $result = ProductStatus::tryFrom($status);

        if (!$result) {
            throw new RuntimeException('Trạng thái sản phẩm không hợp lệ.', 422);
        }

        return $result;
    }

    private function generateSlug(string $value): string
    {
        $value = mb_strtolower(trim($value), 'UTF-8');

        $value = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $value);
        $value = preg_replace('/[^a-z0-9]+/', '-', $value);
        $value = trim($value, '-');

        return $value !== '' ? $value : 'product-' . bin2hex(random_bytes(4));
    }

    private function nullableString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $value = trim((string) $value);

        return $value === '' ? null : $value;
    }

    private function normalizeFiles(?array $files): array
    {
        if (!$files || !isset($files['name'])) {
            return [];
        }

        if (!is_array($files['name'])) {
            return $files['error'] === UPLOAD_ERR_NO_FILE ? [] : [$files];
        }

        $result = [];

        foreach ($files['name'] as $index => $name) {
            if ($files['error'][$index] === UPLOAD_ERR_NO_FILE) {
                continue;
            }

            $result[] = [
                'name' => $name,
                'type' => $files['type'][$index] ?? '',
                'tmp_name' => $files['tmp_name'][$index] ?? '',
                'error' => $files['error'][$index] ?? UPLOAD_ERR_NO_FILE,
                'size' => $files['size'][$index] ?? 0,
            ];
        }

        return $result;
    }

    private function uploadImage(array $file, string $folder): array
    {
        return $this->cloudinary->uploadImage($file, $folder);
    }

    private function deleteUploadedImage(?string $publicId): void
    {
        if (!$publicId) {
            return;
        }

        $this->cloudinary->deleteImage($publicId);
    }
}
