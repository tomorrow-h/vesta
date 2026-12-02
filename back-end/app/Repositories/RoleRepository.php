<?php

namespace App\Repositories;

use App\Entities\Role;
use PDO;

class RoleRepository extends BaseRepository
{
    /**
     * Chuyển dữ liệu MySQL thành Role Entity.
     */
    private function mapToEntity(array $row): Role
    {
        return new Role(
            name: $row['name'],
            description: $row['description'],
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );
    }

    /**
     * Tìm tên Role theo ID.
     */
    public function findNameById(int $id): ?string
    {
        $sql = "
            SELECT name
            FROM roles
            WHERE id = :id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $name = $stmt->fetchColumn();

        return $name !== false ? (string) $name : null;
    }

    /**
     * Tìm Role theo ID.
     */
    public function findById(int $id): ?Role
    {
        $sql = "
            SELECT *
            FROM roles
            WHERE id = :id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * Tìm Role theo tên.
     */
    public function findByName(string $name): ?Role
    {
        $sql = "
            SELECT *
            FROM roles
            WHERE name = :name
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['name' => $name]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * Lấy toàn bộ Role.
     *
     * @return Role[]
     */
    public function findAll(): array
    {
        $sql = "SELECT * FROM roles ORDER BY id ASC";

        $stmt = $this->db->query($sql);
        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return array_map(
            fn(array $row) => $this->mapToEntity($row),
            $rows
        );
    }

    /**
     * Thêm Role mới.
     */
    public function create(Role $role): int
    {
        $sql = "
            INSERT INTO roles (name, description)
            VALUES (:name, :description)
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            'name' => $role->name,
            'description' => $role->description
        ]);

        return (int) $this->db->lastInsertId();
    }

    /**
     * Cập nhật Role.
     */
    public function update(Role $role): bool
    {
        if ($role->id === null) {
            return false;
        }

        $sql = "
            UPDATE roles
            SET
                name = :name,
                description = :description
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $role->id,
            'name' => $role->name,
            'description' => $role->description
        ]);
    }

    /**
     * Xóa Role.
     */
    public function delete(int $id): bool
    {
        $sql = "DELETE FROM roles WHERE id = :id";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute(['id' => $id]);
    }

    public function findIdByName(string $name): ?int
    {
        $sql = '
            SELECT id
            FROM roles
            WHERE name = :name
            LIMIT 1
        ';

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['name' => $name]);

        $id = $stmt->fetchColumn();

        return $id !== false ? (int) $id : null;
    }
}