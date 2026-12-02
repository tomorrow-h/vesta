<?php

declare(strict_types=1);

namespace App\Repositories;

use PDO;

final class AdminUserRepository
{
    private const FIELDS = 'u.id, u.full_name AS fullName, u.email, u.phone,
        UPPER(r.name) AS role, u.status, u.created_at AS createdAt,
        u.updated_at AS updatedAt, u.last_login_at AS lastLoginAt';

    public function __construct(private PDO $db) {}

    public function search(string $search, string $role, string $status, int $page, int $limit): array
    {
        $where = ['1=1'];
        $params = [];
        if ($search !== '') {
            $where[] = '(u.full_name LIKE :name OR u.email LIKE :email OR u.phone LIKE :phone)';
            $term = '%' . strtr($search, ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
            $where[count($where) - 1] = str_replace([':name', ':email', ':phone'],
                [":name ESCAPE '!'", ":email ESCAPE '!'", ":phone ESCAPE '!'"], $where[count($where) - 1]);
            $params += ['name' => $term, 'email' => $term, 'phone' => $term];
        }
        if ($role !== '') {
            $where[] = 'r.name = :role';
            $params['role'] = $role;
        }
        if ($status !== '') {
            $where[] = 'u.status = :status';
            $params['status'] = $status;
        }
        $from = ' FROM users u JOIN roles r ON r.id=u.role_id WHERE ' . implode(' AND ', $where);
        $count = $this->db->prepare("SELECT COUNT(*) AS total,
            COALESCE(SUM(u.status='active'),0) AS active,
            COALESCE(SUM(u.status<>'active'),0) AS restricted" . $from);
        $count->execute($params);
        $statistics = array_map('intval', $count->fetch(PDO::FETCH_ASSOC));
        $pages = max(1, (int) ceil($statistics['total'] / $limit));
        $page = min($page, $pages);
        $offset = ($page - 1) * $limit;
        $query = $this->db->prepare('SELECT ' . self::FIELDS . $from .
            " ORDER BY u.created_at DESC, u.id DESC LIMIT {$limit} OFFSET {$offset}");
        $query->execute($params);
        return [
            'users' => $query->fetchAll(PDO::FETCH_ASSOC),
            'statistics' => $statistics,
            'pagination' => ['currentPage' => $page, 'totalPages' => $pages,
                'totalItems' => $statistics['total'], 'perPage' => $limit],
        ];
    }

    public function find(int $id, bool $lock = false): ?array
    {
        $query = $this->db->prepare('SELECT ' . self::FIELDS .
            ' FROM users u JOIN roles r ON r.id=u.role_id WHERE u.id=:id' . ($lock ? ' FOR UPDATE' : ''));
        $query->execute(['id' => $id]);
        return $query->fetch(PDO::FETCH_ASSOC) ?: null;
    }

    public function lockAdminRole(): void
    {
        // Serialize role/status changes, then re-check the acting admin in the transaction.
        $this->db->query("SELECT id FROM roles WHERE name='ADMIN' FOR UPDATE")->fetchColumn();
    }

    public function roleId(string $name): int
    {
        $query = $this->db->prepare('SELECT id FROM roles WHERE name=:name');
        $query->execute(['name' => $name]);
        $id = $query->fetchColumn();
        if ($id === false) throw new \RuntimeException('Không tìm thấy quyền tài khoản.', 422);
        return (int) $id;
    }

    public function insert(array $data, string $passwordHash): int
    {
        $query = $this->db->prepare('INSERT INTO users (full_name,email,phone,role_id,status,password_hash)
            VALUES (:fullName,:email,:phone,:roleId,:status,:passwordHash)');
        $query->execute($data + ['passwordHash' => $passwordHash]);
        return (int) $this->db->lastInsertId();
    }

    public function update(int $id, array $data): void
    {
        $query = $this->db->prepare('UPDATE users SET full_name=:fullName,
            email_verified_at=CASE WHEN email=:verificationEmail THEN email_verified_at ELSE NULL END,
            email=:email,phone=:phone,role_id=:roleId,status=:status,updated_at=NOW() WHERE id=:id');
        $query->execute($data + ['verificationEmail' => $data['email'], 'id' => $id]);
    }

    public function delete(int $id): void
    {
        $query = $this->db->prepare('DELETE FROM users WHERE id=:id');
        $query->execute(['id' => $id]);
    }
}
