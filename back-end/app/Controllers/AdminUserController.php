<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Routing\Route;

use App\Services\AdminUserService;
use App\Services\AuthService;
use RuntimeException;
use Throwable;

final class AdminUserController
{
    public function __construct(private AdminUserService $users, private AuthService $auth) {}

    public function handle(string $method, ?int $id = null): void
    {
        try {
            $actor = $this->auth->currentUser();
            if (!$actor) throw new RuntimeException('Bạn chưa đăng nhập.', 401);
            if (strtoupper($actor['role']) !== 'ADMIN') throw new RuntimeException('Bạn không có quyền quản lý người dùng.', 403);
            $actorId = (int) $actor['id'];
            $status = 200;
            $data = [];
            if ($method === 'GET') {
                $data = $id === null ? $this->users->list($_GET) : ['user' => $this->users->detail($id)];
            } elseif ($method === 'DELETE' && $id !== null) {
                $this->users->delete($actorId, $id);
            } elseif (in_array($method, ['POST', 'PUT'], true)) {
                if (!preg_match('#^application/json(?:\s*;|$)#i', $_SERVER['CONTENT_TYPE'] ?? '')) {
                    throw new RuntimeException('Yêu cầu Content-Type: application/json.', 400);
                }
                $input = json_decode(file_get_contents('php://input'), true);
                if (!is_array($input) || array_is_list($input)) throw new RuntimeException('Dữ liệu JSON không hợp lệ.', 400);
                if ($method === 'POST' && $id === null) {
                    $data = ['user' => $this->users->create($actorId, $input)];
                    $status = 201;
                } elseif ($method === 'PUT' && $id !== null) {
                    $data = ['user' => $this->users->update($actorId, $id, $input)];
                } else throw new RuntimeException('API endpoint không tồn tại.', 404);
            } else throw new RuntimeException('API endpoint không tồn tại.', 404);
            http_response_code($status);
            echo json_encode(['success' => true, 'data' => $data], JSON_UNESCAPED_UNICODE);
        } catch (Throwable $exception) {
            $status = in_array($exception->getCode(), [400, 401, 403, 404, 409, 422], true) ? $exception->getCode() : 500;
            if ($status === 500) error_log((string) $exception);
            http_response_code($status);
            echo json_encode(['success' => false, 'message' => $status === 500 ? 'Đã xảy ra lỗi máy chủ.' : $exception->getMessage(),
                'data' => (object) []], JSON_UNESCAPED_UNICODE);
        }
    }

    /**
     * List administrator-managed users.
     *
     * @return void
     */
    #[Route('GET', '/api/admin/users')]
    public function index(): void
    {
        $this->handle('GET');
    }

    /**
     * Create an administrator-managed user.
     *
     * @return void
     */
    #[Route('POST', '/api/admin/users')]
    public function store(): void
    {
        $this->handle('POST');
    }

    /**
     * Retrieve an administrator-managed user.
     *
     * @param int $id The user ID.
     * @return void
     */
    #[Route('GET', '/api/admin/users/{id}')]
    public function show(int $id): void
    {
        $this->handle('GET', $id);
    }

    /**
     * Update an administrator-managed user.
     *
     * @param int $id The user ID.
     * @return void
     */
    #[Route('PUT', '/api/admin/users/{id}')]
    public function update(int $id): void
    {
        $this->handle('PUT', $id);
    }

    /**
     * Delete an administrator-managed user.
     *
     * @param int $id The user ID.
     * @return void
     */
    #[Route('DELETE', '/api/admin/users/{id}')]
    public function destroy(int $id): void
    {
        $this->handle('DELETE', $id);
    }

}
