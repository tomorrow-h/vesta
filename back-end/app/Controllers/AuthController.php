<?php

namespace App\Controllers;

use App\Routing\Route;

use App\Services\AuthService;
use JsonException;
use RuntimeException;
use OpenApi\Attributes as OA;

class AuthController
{
    public function __construct(private AuthService $auth)
    {
    }

    #[OA\Post(
        path: "/api/auth/register",
        tags: ["Authentication"],
        summary: "Đăng ký tài khoản",
        description: "Tạo tài khoản người dùng mới.",
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: "object",
                required: ["fullName", "email", "password"],
                properties: [
                    new OA\Property(
                        property: "fullName",
                        type: "string",
                        example: "Nguyễn Văn An"
                    ),
                    new OA\Property(
                        property: "email",
                        type: "string",
                        format: "email",
                        example: "an@gmail.com"
                    ),
                    new OA\Property(
                        property: "password",
                        type: "string",
                        format: "password",
                        minLength: 8,
                        example: "12345678"
                    ),
                    new OA\Property(
                        property: "phone",
                        type: "string",
                        nullable: true,
                        example: "0901234567"
                    )
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: "Đăng ký tài khoản thành công"
            ),
            new OA\Response(
                response: 400,
                description: "JSON không hợp lệ"
            ),
            new OA\Response(
                response: 409,
                description: "Email đã tồn tại"
            ),
            new OA\Response(
                response: 422,
                description: "Dữ liệu không hợp lệ"
            )
        ]
    )]
    #[Route('POST', '/api/auth/register')]
    public function register(): never
    {
        $data = $this->readJson();

        $fullName = trim((string) ($data['fullName'] ?? ''));
        $email = trim((string) ($data['email'] ?? ''));
        $password = (string) ($data['password'] ?? '');
        $phone = trim((string) ($data['phone'] ?? ''));

        if ($fullName === '') {
            $this->respond(422, false, 'Vui lòng nhập họ tên.');
        }

        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->respond(422, false, 'Email không hợp lệ.');
        }

        if (strlen($password) < 8) {
            $this->respond(422, false, 'Mật khẩu phải có ít nhất 8 ký tự.');
        }

        if ($phone !== '' && !preg_match('/^[0-9+\-\s().]{8,20}$/', $phone)) {
            $this->respond(422, false, 'Số điện thoại không hợp lệ.');
        }

        try {
            $user = $this->auth->register(
                $fullName,
                $email,
                $password,
                $phone !== '' ? $phone : null
            );

            $this->respond(
                201,
                true,
                'Đăng ký tài khoản thành công.',
                ['user' => $user]
            );
        } catch (RuntimeException $e) {
            $status = in_array($e->getCode(), [409, 422], true)
                ? $e->getCode()
                : 500;

            $this->respond($status, false, $e->getMessage());
        }
    }

    #[OA\Post(
        path: "/api/auth/login",
        tags: ["Authentication"],
        summary: "Đăng nhập",
        description: "Đăng nhập bằng email và mật khẩu.",
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                type: "object",
                required: ["email", "password"],
                properties: [
                    new OA\Property(
                        property: "email",
                        type: "string",
                        format: "email",
                        example: "an@gmail.com"
                    ),
                    new OA\Property(
                        property: "password",
                        type: "string",
                        format: "password",
                        example: "12345678"
                    )
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: "Đăng nhập thành công"
            ),
            new OA\Response(
                response: 400,
                description: "JSON không hợp lệ"
            ),
            new OA\Response(
                response: 401,
                description: "Email hoặc mật khẩu không chính xác"
            ),
            new OA\Response(
                response: 403,
                description: "Tài khoản không được phép đăng nhập"
            ),
            new OA\Response(
                response: 422,
                description: "Dữ liệu không hợp lệ"
            )
        ]
    )]
    #[Route('POST', '/api/auth/login')]
    public function login(): never
    {
        $data = $this->readJson();
        $email = trim((string) ($data['email'] ?? ''));
        $password = (string) ($data['password'] ?? '');

        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->respond(422, false, 'Email không hợp lệ.');
        }

        if ($password === '') {
            $this->respond(422, false, 'Vui lòng nhập mật khẩu.');
        }

        try {
            $user = $this->auth->login($email, $password);
            $this->respond(200, true, 'Đăng nhập thành công.', ['user' => $user]);
        } catch (RuntimeException $e) {
            $status = in_array($e->getCode(), [401, 403], true) ? $e->getCode() : 500;
            $this->respond($status, false, $e->getMessage());
        }
    }

    #[OA\Get(
        path: "/api/auth/me",
        tags: ["Authentication"],
        summary: "Lấy thông tin người dùng hiện tại",
        description: "Lấy thông tin tài khoản đang đăng nhập.",
        security: [["bearerAuth" => []]],
        responses: [
            new OA\Response(
                response: 200,
                description: "Lấy thông tin người dùng thành công"
            ),
            new OA\Response(
                response: 401,
                description: "Chưa đăng nhập hoặc token không hợp lệ"
            )
        ]
    )]
    #[Route('GET', '/api/auth/me')]
    public function me(): never
    {
        $user = $this->auth->currentUser();

        if (!$user) {
            $this->respond(401, false, 'Bạn chưa đăng nhập.');
        }

        $this->respond(
            200,
            true,
            'Lấy thông tin người dùng thành công.',
            ['user' => $user]
        );
    }

    #[OA\Post(
        path: "/api/auth/logout",
        tags: ["Authentication"],
        summary: "Đăng xuất",
        description: "Đăng xuất tài khoản hiện tại.",
        security: [["bearerAuth" => []]],
        responses: [
            new OA\Response(
                response: 200,
                description: "Đăng xuất thành công"
            ),
            new OA\Response(
                response: 401,
                description: "Chưa đăng nhập hoặc token không hợp lệ"
            )
        ]
    )]
    #[Route('POST', '/api/auth/logout')]
    public function logout(): never
    {
        $this->auth->logout();
        $this->respond(200, true, 'Đăng xuất thành công.');
    }

    private function readJson(): array
    {
        try {
            $data = json_decode(
                file_get_contents('php://input'),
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

    private function respond(
        int $status,
        bool $success,
        string $message,
        array $data = []
    ): never {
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