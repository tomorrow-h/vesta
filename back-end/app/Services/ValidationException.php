<?php

namespace App\Services;

use RuntimeException;

/**
 * Lỗi validate có danh sách lỗi theo từng trường (HTTP 422).
 * Kế thừa RuntimeException nên các controller cũ vẫn bắt được.
 */
class ValidationException extends RuntimeException
{
    /** @param array<string, string> $errors */
    public function __construct(public readonly array $errors)
    {
        parent::__construct('Dữ liệu không hợp lệ.', 422);
    }
}