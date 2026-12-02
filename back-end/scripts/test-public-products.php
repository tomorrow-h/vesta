<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';

use App\Config\Database;
use App\Repositories\ProductRepository;

function verify(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
    echo "[PASS] {$message}\n";
}
$db = Database::getConnection();
$original = (string) $db->query('SELECT DATABASE()')->fetchColumn();
$testName = 'vesta_catalog_test_' . bin2hex(random_bytes(6));
if (!preg_match('/^vesta_catalog_test_[a-f0-9]{12}$/D', $testName)) throw new RuntimeException('Invalid test scope.');
$created = false;
$exitCode = 0;
try {
    $db->exec("CREATE DATABASE `{$testName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $created = true;
    $db->exec("USE `{$testName}`");
    $schema = file_get_contents(dirname(__DIR__) . '/database/schema.sql');
    $schema = preg_replace('/^CREATE DATABASE IF NOT EXISTS company_website\b[\s\S]*?;\s*/m', '', $schema);
    $schema = preg_replace('/^USE company_website;\s*/m', '', $schema);
    if (preg_match('/\b(?:CREATE\s+DATABASE|USE\s+[a-z_])/i', preg_replace('/--[^\r\n]*/', '', $schema))) throw new RuntimeException('Schema escapes test scope.');
    $db->exec($schema);
    $db->exec("INSERT INTO categories (name,slug) VALUES ('Chairs','chairs'),('Tables','tables')");
    $categories = $db->query('SELECT id FROM categories ORDER BY id')->fetchAll(PDO::FETCH_COLUMN);
    $insert = $db->prepare('INSERT INTO products (name,slug,sku,category_id,price,stock_quantity,status)
        VALUES (:name,:slug,:sku,:category,:price,:stock,:status)');
    for ($index = 1; $index <= 26; $index++) {
        $insert->execute(['name' => sprintf('Product %02d', $index), 'slug' => 'product-' . $index,
            'sku' => 'SKU-' . $index, 'category' => $categories[$index % 2], 'price' => $index * 1000,
            'stock' => $index % 2, 'status' => $index === 26 ? 'draft' : 'published']);
    }
    $repository = new ProductRepository();
    $first = $repository->findAll([], 1, 12, true);
    $second = $repository->findAll([], 2, 12, true);
    $third = $repository->findAll([], 3, 12, true);
    verify($first['pagination']['total'] === 25 && $first['pagination']['total_pages'] === 3
        && count($first['products']) === 12 && count($second['products']) === 12 && count($third['products']) === 1,
        '25 published products paginate as 12/12/1; drafts are excluded');
    verify(array_intersect(array_map(fn($p) => $p->id, $first['products']), array_map(fn($p) => $p->id, $second['products'])) === [], 'Pages contain distinct products');
    $filtered = $repository->findAll(['minPrice' => 5000, 'maxPrice' => 15000, 'stock' => 'available', 'sortBy' => 'price', 'sortOrder' => 'asc'], 1, 12, true);
    verify($filtered['pagination']['total'] === 6 && $filtered['products'][0]->price == 5000 && $filtered['products'][5]->price == 15000,
        'Price, stock and ordering apply before pagination');
    verify($repository->findAll(['categoryId' => $categories[0]], 1, 12, true)['pagination']['total'] === 12,
        'Category totals are independent of the current page');
    verify($repository->findAll(['keyword' => 'SKU-25'], 1, 12, true)['pagination']['total'] === 1
        && $repository->findAll(['stock' => 'out'], 1, 12, true)['pagination']['total'] === 12, 'Search and out-of-stock filter cover the whole catalog');
    verify(array_sum(array_column($repository->publicCategoryCounts(), 'total')) === 25, 'Sidebar category counts cover all published products');
    verify($repository->findAll([], 999, 12, true)['pagination']['current_page'] === 3
        && $repository->findAll(['keyword' => 'not-found'], 999, 12, true)['pagination']['current_page'] === 1, 'Stale pages clamp to the last valid public page');
    $rejected = false;
    try { $repository->findAll(['minPrice' => 'bad'], 1, 12, true); } catch (RuntimeException $error) { $rejected = $error->getCode() === 422; }
    verify($rejected, 'Invalid price filters are rejected');
} catch (Throwable $exception) {
    fwrite(STDERR, '[FAIL] ' . $exception->getMessage() . "\n");
    $exitCode = 1;
} finally {
    if ($db->inTransaction()) $db->rollBack();
    if ($created) {
        $db->exec('USE `' . str_replace('`', '``', $original) . '`');
        $db->exec("DROP DATABASE `{$testName}`");
    }
}
exit($exitCode);
