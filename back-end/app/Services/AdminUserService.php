<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\AdminUserRepository;
use PDO;
use PDOException;
use RuntimeException;
use Throwable;

final class AdminUserService
{
    public function __construct(private PDO $db, private AdminUserRepository $users) {}

    public function list(array $query): array
    {
        $search = $this->text($query, 'search');
        $role = $this->text($query, 'role');
        $status = $this->text($query, 'status');
        if (mb_strlen($search) > 190) throw new RuntimeException('Từ khoá tối đa 190 ký tự.', 422);
        $this->validateOptions($role, $status, true);
        $page = filter_var($query['page'] ?? 1, FILTER_VALIDATE_INT);
        $limit = filter_var($query['limit'] ?? 10, FILTER_VALIDATE_INT);
        if (!$page || $page < 1 || !in_array($limit, [10, 20, 50], true)) {
            throw new RuntimeException('Phân trang không hợp lệ.', 422);
        }
        return $this->users->search($search, $role, $status, $page, $limit);
    }

    public function detail(int $id): array
    {
        return $this->users->find($id) ?? throw new RuntimeException('Không tìm thấy người dùng.', 404);
    }

    public function create(int $actorId, array $input): array
    {
        $data = $this->validate($input);
        $password = $this->text($input, 'password', false);
        if (mb_strlen($password) < 8 || strlen($password) > 72) {
            throw new RuntimeException('Mật khẩu cần ít nhất 8 ký tự và tối đa 72 byte.', 422);
        }
        $hash = password_hash($password, PASSWORD_DEFAULT);
        return $this->transaction($actorId, function () use ($data, $hash) {
            return $this->detail($this->users->insert($data, $hash));
        });
    }

    public function update(int $actorId, int $id, array $input): array
    {
        $data = $this->validate($input);
        return $this->transaction($actorId, function () use ($actorId, $id, $data) {
            $current = $this->users->find($id, true);
            if (!$current) throw new RuntimeException('Không tìm thấy người dùng.', 404);
            if ($id === $actorId && ($data['roleId'] !== $this->users->roleId('ADMIN') || $data['status'] !== 'active')) {
                throw new RuntimeException('Không thể tự khoá hoặc hạ quyền tài khoản đang đăng nhập.', 409);
            }
            $this->users->update($id, $data);
            return $this->detail($id);
        });
    }

    public function delete(int $actorId, int $id): void
    {
        $this->transaction($actorId, function () use ($actorId, $id) {
            if (!$this->users->find($id, true)) throw new RuntimeException('Không tìm thấy người dùng.', 404);
            if ($id === $actorId) throw new RuntimeException('Không thể xoá tài khoản đang đăng nhập.', 409);
            $this->users->delete($id);
            return [];
        });
    }

    private function transaction(int $actorId, callable $operation): array
    {
        $this->db->beginTransaction();
        try {
            $this->users->lockAdminRole();
            $actor = $this->users->find($actorId, true);
            if (!$actor || $actor['role'] !== 'ADMIN' || $actor['status'] !== 'active') {
                throw new RuntimeException('Bạn không có quyền quản lý người dùng.', 403);
            }
            $result = $operation();
            $this->db->commit();
            return $result;
        } catch (Throwable $exception) {
            if ($this->db->inTransaction()) $this->db->rollBack();
            if ($exception instanceof PDOException && (int) ($exception->errorInfo[1] ?? 0) === 1062) {
                throw new RuntimeException('Email đã được sử dụng.', 409);
            }
            if ($exception instanceof PDOException && (int) ($exception->errorInfo[1] ?? 0) === 1451) {
                throw new RuntimeException('Tài khoản có dữ liệu liên quan nên không thể xoá. Hãy đổi trạng thái sang bị khoá.', 409);
            }
            throw $exception;
        }
    }

    private function text(array $input, string $key, bool $trim = true): string
    {
        $value = $input[$key] ?? '';
        if (!is_string($value)) throw new RuntimeException('Dữ liệu tài khoản không hợp lệ.', 422);
        return $trim ? trim($value) : $value;
    }

    private function validateOptions(string $role, string $status, bool $filter = false): void
    {
        if (!in_array($role, $filter ? ['', 'ADMIN', 'CUSTOMER'] : ['ADMIN', 'CUSTOMER'], true)
            || !in_array($status, $filter ? ['', 'active', 'inactive', 'blocked'] : ['active', 'inactive', 'blocked'], true)) {
            throw new RuntimeException('Quyền hoặc trạng thái không hợp lệ.', 422);
        }
    }

    private function validate(array $input): array
    {
        $name = $this->text($input, 'fullName');
        $email = mb_strtolower($this->text($input, 'email'));
        $phone = $this->text($input, 'phone');
        $role = $this->text($input, 'role');
        $status = $this->text($input, 'status');
        if ($name === '' || mb_strlen($name) > 120) throw new RuntimeException('Họ tên cần từ 1 đến 120 ký tự.', 422);
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 190) throw new RuntimeException('Email không hợp lệ.', 422);
        if (mb_strlen($phone) > 30 || ($phone !== '' && !preg_match('/^[+0-9().\s-]+$/D', $phone))) {
            throw new RuntimeException('Số điện thoại không hợp lệ hoặc vượt quá 30 ký tự.', 422);
        }
        $this->validateOptions($role, $status);
        return ['fullName' => $name, 'email' => $email, 'phone' => $phone === '' ? null : $phone,
            'roleId' => $this->users->roleId($role), 'status' => $status];
    }
}
