<?php

declare(strict_types=1);

use App\Config\Database;
use App\Config\Initializer;

require_once __DIR__ . '/vendor/autoload.php';

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

date_default_timezone_set('Asia/Ho_Chi_Minh');

// Kết nối database.
$db = Database::getConnection();

// Khởi tạo dữ liệu nền nếu chưa tồn tại.
$initializer = new Initializer($db);
$initializer->initialize();

return $db;