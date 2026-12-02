<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';

use App\Config\Database;
use App\Config\GenData;
use App\Config\Initializer;

function expect(bool $condition, string $message): void
{
    if (!$condition) {
        throw new RuntimeException($message);
    }
    echo "[PASS] {$message}\n";
}

function counts(PDO $db): array
{
    $result = [];
    foreach (['roles', 'users', 'categories', 'category_attributes', 'products', 'product_attribute_values', 'carts', 'cart_items', 'orders', 'order_items'] as $table) {
        $result[$table] = (int) $db->query("SELECT COUNT(*) FROM `{$table}`")->fetchColumn();
    }
    return $result;
}

$db = Database::getConnection();
$original = (string) $db->query('SELECT DATABASE()')->fetchColumn();
$testName = 'vesta_seed_test_' . bin2hex(random_bytes(6));
if (!preg_match('/^vesta_seed_test_[a-f0-9]{12}$/D', $testName)) {
    throw new RuntimeException('Invalid isolated test database name.');
}
$created = false;
$exitCode = 0;

try {
    $db->exec("CREATE DATABASE `{$testName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $created = true;
    $db->exec("USE `{$testName}`");

    // The repository schema explicitly targets company_website. Remove those
    // two directives before executing it, so this test never imports into it.
    $schema = file_get_contents(dirname(__DIR__) . '/database/schema.sql');
    $schema = preg_replace('/^CREATE DATABASE IF NOT EXISTS company_website\b[\s\S]*?;\s*/m', '', $schema);
    $schema = preg_replace('/^USE company_website;\s*/m', '', $schema);
    $withoutComments = preg_replace('/--[^\r\n]*/', '', $schema);
    if (preg_match('/\b(?:CREATE\s+DATABASE|USE\s+[a-z_])/i', $withoutComments)) {
        throw new RuntimeException('Refusing a schema that changes database scope.');
    }
    expect($db->query('SELECT DATABASE()')->fetchColumn() === $testName, 'All fixture writes are isolated from the configured database');
    $db->exec($schema);
    $_ENV['ADMIN_PASSWORD'] = bin2hex(random_bytes(24));
    $_ENV['GENERATE_SAMPLE_DATA'] = 'false';
    $initializer = new Initializer($db);
    $initializer->initialize();
    expect((int) $db->query('SELECT COUNT(*) FROM products')->fetchColumn() === 0, 'Generation is opt-in; normal initialization does not add samples');

    $db->exec("INSERT INTO categories (name, slug, status) VALUES ('User category', 'sofa', 'inactive')");
    $categoryId = (int) $db->lastInsertId();
    $db->exec("INSERT INTO products (category_id, name, slug, sku, price, status) VALUES ({$categoryId}, 'User product', 'user-product', 'USER-KEEP', 12345, 'published')");
    $db->exec("INSERT INTO products (category_id, name, slug, sku, price, status) VALUES ({$categoryId}, 'Existing sample key', 'existing-sample-key', 'DEMO-VESTA-001', 432100, 'published')");
    $_ENV['GENERATE_SAMPLE_DATA'] = 'true';
    $initializer->initialize();

    expect((int) $db->query("SELECT COUNT(*) FROM products WHERE sku LIKE 'DEMO-VESTA-%'")->fetchColumn() === 9, 'Nine sample products resolve categories by natural keys');
    expect((int) $db->query("SELECT COUNT(*) FROM orders WHERE order_code LIKE 'DEMO-VESTA-%'")->fetchColumn() === 12, 'Twelve orders cover all six order statuses');
    expect((int) $db->query('SELECT COUNT(*) FROM order_items')->fetchColumn() === 24, 'Order snapshots contain both product lines');
    expect((int) $db->query('SELECT COUNT(*) FROM carts')->fetchColumn() === 3 && (int) $db->query('SELECT COUNT(*) FROM cart_items')->fetchColumn() === 2, 'Sample carts include populated and empty carts');
    expect($db->query("SELECT status FROM categories WHERE slug='sofa'")->fetchColumn() === 'inactive' && $db->query("SELECT name FROM products WHERE sku='DEMO-VESTA-001'")->fetchColumn() === 'Existing sample key', 'Existing categories and matching SKUs are preserved');
    expect((int) $db->query("SELECT COUNT(*) FROM orders o WHERE subtotal <> (SELECT SUM(line_total) FROM order_items i WHERE i.order_id=o.id) OR total_amount <> subtotal+shipping_fee-discount_amount")->fetchColumn() === 0, 'Order totals match line totals and shipping');

    $before = counts($db);
    $initializer->initialize();
    expect(counts($db) === $before, 'Repeated initialization does not duplicate samples');
    $db->exec("UPDATE products SET name='User edit', price=777 WHERE sku='DEMO-VESTA-002'");
    $db->exec("DELETE FROM orders WHERE order_code='DEMO-VESTA-0001'");
    $initializer->initialize();
    expect($db->query("SELECT name FROM products WHERE sku='DEMO-VESTA-002'")->fetchColumn() === 'User edit' && (int) $db->query("SELECT COUNT(*) FROM orders WHERE order_code='DEMO-VESTA-0001'")->fetchColumn() === 0, 'Completed seed versions preserve later edits and deletions');

    $db->exec("DELETE FROM orders WHERE order_code LIKE 'DEMO-VESTA-%'");
    $db->exec('DELETE FROM app_seed_runs');
    $beforeFailure = counts($db);
    $db->exec("CREATE TRIGGER reject_sample_order BEFORE INSERT ON orders FOR EACH ROW SET NEW.total_amount = IF(NEW.order_code='DEMO-VESTA-0005', -1, NEW.total_amount)");
    $failed = false;
    try {
        $initializer->initialize();
    } catch (PDOException) {
        $failed = true;
    }
    expect($failed && !$db->inTransaction() && counts($db) === $beforeFailure && (int) $db->query('SELECT COUNT(*) FROM app_seed_runs')->fetchColumn() === 0, 'A midway error rolls back orders, items and the completion marker together');
    $db->exec('DROP TRIGGER reject_sample_order');
    $initializer->initialize();
    $find = $db->prepare('SELECT completed_at FROM app_seed_runs WHERE seed_key=:seed_key');
    $find->execute(['seed_key' => GenData::VERSION]);
    $completed = $find->fetchColumn();
    expect(is_string($completed) && $completed !== '', 'A failed seed can retry successfully');
} catch (Throwable $exception) {
    fwrite(STDERR, '[FAIL] ' . $exception->getMessage() . "\n");
    $exitCode = 1;
} finally {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    if ($created) {
        $db->exec('USE `' . str_replace('`', '``', $original) . '`');
        // Only this randomly named test database may be removed.
        $db->exec("DROP DATABASE `{$testName}`");
    }
}

exit($exitCode);
