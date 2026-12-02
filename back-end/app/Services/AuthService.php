<?php

namespace App\Services;

use App\Enums\UserStatus;
use App\Repositories\UserRepository;
use App\Entities\User;
use App\Repositories\RoleRepository;
use RuntimeException;

class AuthService
{
    public function __construct(
        private UserRepository $users,
        private RoleRepository $roles
    ) {
    }

    public function register(
        string $fullName,
        string $email,
        string $password,
        ?string $phone = null
    ): array {
        if ($this->users->findByEmail($email)) {
            throw new RuntimeException('Email đã được sử dụng.', 409);
        }

        $defaultRoleId = $this->roles->findIdByName('CUSTOMER');

        if ($defaultRoleId === null) {
            throw new RuntimeException(
                'Không tìm thấy role CUSTOMER.',
                500
            );
        }

        $passwordHash = password_hash($password, PASSWORD_DEFAULT);

        $user = new User(
            roleId: $defaultRoleId,
            fullName: $fullName,
            email: $email,
            passwordHash: $passwordHash,
            phone: $phone
        );

        $userId = $this->users->create($user);

        $createdUser = $this->users->findById($userId);

        if (!$createdUser) {
            throw new RuntimeException('Không thể tạo tài khoản.', 500);
        }

        return [
            'id' => $createdUser->id,
            'fullName' => $createdUser->fullName,
            'email' => $createdUser->email,
            'phone' => $createdUser->phone,
        ];
    }

    public function login(string $email, string $password): array
    {
        $user = $this->users->findByEmail(mb_strtolower(trim($email)));

        if (!$user || !password_verify($password, $user->passwordHash)) {
            throw new RuntimeException('Email hoặc mật khẩu không chính xác.', 401);
        }

        if ($user->status !== UserStatus::ACTIVE) {
            throw new RuntimeException('Tài khoản hiện không thể đăng nhập.', 403);
        }

        if (session_status() !== PHP_SESSION_ACTIVE) {
            throw new RuntimeException('Session chưa được khởi tạo.', 500);
        }

        session_regenerate_id(true);
        $this->users->updateLastLoginAt($user->id);

        $_SESSION['user_id'] = $user->id;

        return $this->serializeUser($user);
    }

    public function currentUser(): ?array
    {
        $userId = $_SESSION['user_id'] ?? null;
        if (!$userId) {
            return null;
        }

        $user = $this->users->findById((int) $userId);
        if (!$user || $user->status !== UserStatus::ACTIVE) {
            unset($_SESSION['user_id']);
            return null;
        }

        return $this->serializeUser($user);
    }

    public function logout(): void
    {
        $_SESSION = [];

        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', [
                'expires' => time() - 42000,
                'path' => $params['path'],
                'domain' => $params['domain'],
                'secure' => $params['secure'],
                'httponly' => $params['httponly'],
                'samesite' => $params['samesite'] ?? 'Lax',
            ]);
        }

        if (session_status() === PHP_SESSION_ACTIVE) {
            session_destroy();
        }
    }

    private function serializeUser(User $user): array
    {
        $roleName = $this->roles->findNameById($user->roleId);

        if ($roleName === null) {
            throw new RuntimeException('Không tìm thấy quyền của người dùng.', 500);
        }

        return [
            'id' => $user->id,
            'roleId' => $user->roleId,
            'role' => $roleName,
            'fullName' => $user->fullName,
            'email' => $user->email,
            'phone' => $user->phone,
            'status' => $user->status->value,
            'emailVerifiedAt' => $user->emailVerifiedAt,
            'lastLoginAt' => $user->lastLoginAt,
        ];
    }
}