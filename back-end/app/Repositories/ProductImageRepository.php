<?php

namespace App\Repositories;

use App\Entities\ProductImage;
use PDO;

class ProductImageRepository extends BaseRepository
{
    private function mapToEntity(array $row): ProductImage
    {
        return new ProductImage(
            productId: (int) $row['product_id'],
            imagePath: $row['image_path'],
            cloudinaryPublicId: $row['cloudinary_public_id'] ?? null,
            altText: $row['alt_text'],
            sortOrder: (int) $row['sort_order'],
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );
    }

    public function findById(int $id): ?ProductImage
    {
        $sql = "
            SELECT *
            FROM product_images
            WHERE id = :id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    public function findByProductId(int $productId): array
    {
        $sql = "
            SELECT *
            FROM product_images
            WHERE product_id = :product_id
            ORDER BY sort_order ASC, id ASC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['product_id' => $productId]);

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    public function create(ProductImage $image): int
    {
        $sql = "
            INSERT INTO product_images (
                product_id,
                image_path,
                cloudinary_public_id,
                alt_text,
                sort_order
            ) VALUES (
                :product_id,
                :image_path,
                :cloudinary_public_id,
                :alt_text,
                :sort_order
            )
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            'product_id' => $image->productId,
            'image_path' => $image->imagePath,
            'cloudinary_public_id' => $image->cloudinaryPublicId,
            'alt_text' => $image->altText,
            'sort_order' => $image->sortOrder
        ]);

        return (int) $this->db->lastInsertId();
    }

    public function update(ProductImage $image): bool
    {
        if ($image->id === null) {
            return false;
        }

        $sql = "
            UPDATE product_images
            SET
                product_id = :product_id,
                image_path = :image_path,
                cloudinary_public_id = :cloudinary_public_id,
                alt_text = :alt_text,
                sort_order = :sort_order
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $image->id,
            'product_id' => $image->productId,
            'image_path' => $image->imagePath,
            'cloudinary_public_id' => $image->cloudinaryPublicId,
            'alt_text' => $image->altText,
            'sort_order' => $image->sortOrder
        ]);
    }

    public function delete(int $id): void
    {
        $product = $this->products->findById($id);

        if (!$product) {
            throw new RuntimeException('Không tìm thấy sản phẩm.', 404);
        }

        // Phải lấy danh sách ảnh trước khi xóa bản ghi trong database.
        $images = $this->images->findByProductId($id);

        // Thu thập public_id của ảnh đại diện và ảnh thư viện.
        $publicIds = [];

        if (!empty($product->thumbnailPublicId)) {
            $publicIds[] = $product->thumbnailPublicId;
        }

        foreach ($images as $image) {
            if (!empty($image->cloudinaryPublicId)) {
                $publicIds[] = $image->cloudinaryPublicId;
            }
        }

        $connection = $this->products->getConnection();

        try {
            $connection->beginTransaction();

            if (!$this->images->deleteByProductId($id)) {
                throw new RuntimeException('Không thể xóa ảnh sản phẩm.');
            }

            if (!$this->products->delete($id)) {
                throw new RuntimeException('Không thể xóa sản phẩm.');
            }

            $connection->commit();
        } catch (Throwable $e) {
            if ($connection->inTransaction()) {
                $connection->rollBack();
            }

            throw $e;
        }

        // Chỉ xóa ảnh Cloudinary sau khi database đã xóa thành công.
        foreach (array_unique($publicIds) as $publicId) {
            try {
                $this->deleteUploadedImage($publicId);
            } catch (Throwable $e) {
                // Không để lỗi Cloudinary làm thất bại thao tác xóa sản phẩm.
                error_log(
                    '[ProductService::delete] Không thể xóa ảnh Cloudinary '
                    . $publicId . ': ' . $e->getMessage()
                );
            }
        }
    }

    public function deleteByProductId(int $productId): bool
    {
        $sql = "
            DELETE FROM product_images
            WHERE product_id = :product_id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['product_id' => $productId]);
    }
}