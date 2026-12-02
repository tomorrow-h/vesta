<?php

namespace App\OpenApi;

use OpenApi\Attributes as OA;

#[OA\Info(
    title: "Company Website API",
    version: "1.0.0",
    description: "Tài liệu API cho hệ thống website công ty."
)]
#[OA\Server(
    url: "http://localhost",
    description: "Local development server"
)]
#[OA\SecurityScheme(
    securityScheme: "sessionCookie",
    type: "apiKey",
    in: "cookie",
    name: "PHPSESSID",
    description: "Phiên đăng nhập PHP; đăng nhập qua /api/auth/login trước khi gọi API cần quyền."
)]
#[OA\SecurityScheme(
    securityScheme: "bearerAuth",
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT"
)]
class OpenApiSpec
{
}