<?php

require_once dirname(__DIR__) . '/vendor/autoload.php';

use App\Config\Database;

/**
 * Smoke test: kết nối MySQL + khởi tạo Repository + chạy các truy vấn chỉ đọc.
 * Không INSERT, UPDATE hoặc DELETE dữ liệu.
 */

$tests = [
    'RoleRepository' => ['findAll', []],
    'UserRepository' => ['findById', [1]],
    'ProductRepository' => ['findAll', []],
    'ProductImageRepository' => ['findByProductId', [1]],
    'CartRepository' => ['findByUserId', [1]],
    'CartItemRepository' => ['findByCartId', [1]],
    'CategoryRepository' => ['findAll', []],
    'OrderRepository' => ['findAll', []],
    'OrderItemRepository' => ['findByOrderId', [1]],
    'CommentRepository' => ['findRootCommentsByNewsId', [1]],
    'ContactMessageRepository' => ['findAll', []],
    'FAQRepository' => ['findAll', []],
    'NewsRepository' => ['findAll', []],
    'NewsCategoryRepository' => ['findAll', []],
    'PageContentRepository' => ['findAll', []],
];

$passed = 0;
$failed = 0;

function printResult(string $status, string $name, string $detail = ''): void
{
    echo sprintf("[%s] %s%s\n", $status, $name, $detail !== '' ? " - {$detail}" : '');
}

try {
    $db = Database::getConnection();

    $databaseName = $db->query('SELECT DATABASE()')->fetchColumn();
    $mysqlVersion = $db->query('SELECT VERSION()')->fetchColumn();

    echo "============================================\n";
    echo " MYSQL CONNECTION & REPOSITORY TEST\n";
    echo "============================================\n";
    printResult('PASS', 'MySQL connection', "database={$databaseName}, version={$mysqlVersion}");
    echo "\n--- Repository tests (read-only) ---\n";

    foreach ($tests as $repositoryName => [$method, $arguments]) {
        $class = "App\\Repositories\\{$repositoryName}";

        try {
            if (!class_exists($class)) {
                throw new RuntimeException("Class {$class} not found. Check Composer autoload.");
            }

            $repository = new $class();

            if (!method_exists($repository, $method)) {
                throw new RuntimeException("Method {$method}() not found.");
            }

            $result = $repository->{$method}(...$arguments);

            if (is_array($result)) {
                $detail = count($result) . ' row(s) mapped';
            } elseif (is_object($result)) {
                $detail = 'Entity mapped: ' . get_class($result);
            } else {
                $detail = $result === null ? 'query OK, no matching record' : 'query OK';
            }

            printResult('PASS', $repositoryName . '::' . $method, $detail);
            $passed++;
        } catch (Throwable $e) {
            printResult('FAIL', $repositoryName . '::' . $method, $e->getMessage());
            $failed++;
        }
    }

    echo "\n============================================\n";
    echo "SUMMARY: {$passed} passed, {$failed} failed\n";
    echo "============================================\n";

    exit($failed === 0 ? 0 : 1);

} catch (Throwable $e) {
    echo "[FAIL] MySQL connection: {$e->getMessage()}\n";
    exit(1);
}
