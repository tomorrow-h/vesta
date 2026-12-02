<?php

namespace App\Controllers\Concerns;

use App\Services\ValidationException;
use JsonException;
use RuntimeException;

trait JsonApi
{
    private function requireAdmin(): array
    {
        $user = $this->auth->currentUser();

        if (!$user) {
            throw new RuntimeException('Bạn chưa đăng nhập.', 401);
        }

        $adminRoleId = $this->roles->findIdByName('ADMIN');

        if ($adminRoleId === null || (int) $user['roleId'] !== $adminRoleId) {
            throw new RuntimeException('Bạn không có quyền thực hiện chức năng này.', 403);
        }

        return $user;
    }

    private function readJson(): array
    {
        try {
            $data = json_decode(
                file_get_contents('php://input') ?: '{}',
                true,
                512,
                JSON_THROW_ON_ERROR
            );
        } catch (JsonException) {
            $this->respond(400, false, 'JSON không hợp lệ.');
        }

        if (!is_array($data)) {
            $this->respond(400, false, 'Request body phải là JSON object.');
        }

        return $data;
    }

    private function handleException(RuntimeException $e): never
    {
        if ($e instanceof ValidationException) {
            $this->respond(422, false, $e->getMessage(), ['errors' => $e->errors]);
        }

        $status = in_array($e->getCode(), [400, 401, 403, 404, 409, 422], true)
            ? $e->getCode()
            : 500;

        if ($status === 500) {
            error_log((string) $e);
        }

        $this->respond(
            $status,
            false,
            $status === 500 ? 'Đã xảy ra lỗi máy chủ.' : $e->getMessage()
        );
    }

    private function respond(int $status, bool $success, string $message, array $data = []): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');

        echo json_encode([
            'success' => $success,
            'message' => $message,
            'data' => (object) $data,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        exit;
    }
}
