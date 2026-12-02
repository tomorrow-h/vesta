<?php

namespace App\Repositories;

use App\Entities\User;
use App\Enums\UserStatus;
use PDO;

class UserRepository extends BaseRepository
{
    /**
     * Chuyển một dòng dữ liệu MySQL thành User Entity.
     */
    private function mapToEntity(array $row): User
    {
        $user = new User(
            roleId: (int) $row['role_id'],
            fullName: $row['full_name'],
            email: $row['email'],
            passwordHash: $row['password_hash'],
            phone: $row['phone'],
            status: UserStatus::from($row['status']),
            id: (int) $row['id'],
            createdAt: $row['created_at'],
            updatedAt: $row['updated_at']
        );

        $user->emailVerifiedAt = $row['email_verified_at'];
        $user->lastLoginAt = $row['last_login_at'];

        return $user;
    }

    /**
     * Tìm User theo ID.
     */
    public function findById(int $id): ?User
    {
        $sql = "
            SELECT *
            FROM users
            WHERE id = :id
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * Tìm User theo email.
     */
    public function findByEmail(string $email): ?User
    {
        $sql = "
            SELECT *
            FROM users
            WHERE email = :email
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute(['email' => $email]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        return $row ? $this->mapToEntity($row) : null;
    }

    /**
     * Thêm User mới.
     */
    public function create(User $user): int
    {
        $sql = "
            INSERT INTO users (
                role_id,
                full_name,
                email,
                password_hash,
                phone,
                status
            ) VALUES (
                :role_id,
                :full_name,
                :email,
                :password_hash,
                :phone,
                :status
            )
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            'role_id' => $user->roleId,
            'full_name' => $user->fullName,
            'email' => $user->email,
            'password_hash' => $user->passwordHash,
            'phone' => $user->phone,
            'status' => $user->status->value
        ]);

        return (int) $this->db->lastInsertId();
    }

    /**
     * Cập nhật User.
     */
    public function update(User $user): bool
    {
        if ($user->id === null) {
            return false;
        }

        $sql = "
            UPDATE users
            SET
                role_id = :role_id,
                full_name = :full_name,
                email = :email,
                password_hash = :password_hash,
                phone = :phone,
                status = :status
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $user->id,
            'role_id' => $user->roleId,
            'full_name' => $user->fullName,
            'email' => $user->email,
            'password_hash' => $user->passwordHash,
            'phone' => $user->phone,
            'status' => $user->status->value
        ]);
    }

    /**
     * Xóa User theo ID.
     */
    public function delete(int $id): bool
    {
        $sql = "DELETE FROM users WHERE id = :id";

        $stmt = $this->db->prepare($sql);
        return $stmt->execute(['id' => $id]);
    }

    public function updateLastLoginAt(int $userId): bool
    {
        $sql = '
            UPDATE users
            SET last_login_at = NOW()
            WHERE id = :id
        ';

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            'id' => $userId,
        ]);
    }
}