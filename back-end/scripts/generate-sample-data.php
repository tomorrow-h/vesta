<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';

use App\Config\Database;
use App\Config\Initializer;

try {
    $db = Database::getConnection();
    // Invoking this CLI is the explicit opt-in; the web initializer reads .env.
    $_ENV['GENERATE_SAMPLE_DATA'] = 'true';
    (new Initializer($db))->initialize();

    $counts = [
        'sample_products' => $db->query("SELECT COUNT(*) FROM products WHERE sku LIKE 'DEMO-VESTA-%'")->fetchColumn(),
        'sample_customers' => $db->query("SELECT COUNT(*) FROM users WHERE email LIKE 'demo.customer.%@vesta.example.invalid'")->fetchColumn(),
        'sample_orders' => $db->query("SELECT COUNT(*) FROM orders WHERE order_code LIKE 'DEMO-VESTA-%'")->fetchColumn(),
        'sample_carts' => $db->query("SELECT COUNT(*) FROM carts c JOIN users u ON u.id=c.user_id WHERE u.email LIKE 'demo.customer.%@vesta.example.invalid'")->fetchColumn(),
    ];
    echo json_encode(['initialized' => true, 'counts' => array_map('intval', $counts)], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n";
} catch (Throwable $exception) {
    fwrite(STDERR, '[ERROR] ' . $exception->getMessage() . "\n");
    exit(1);
}
