<?php

require_once dirname(__DIR__) . '/vendor/autoload.php';

use App\Config\Database;

try {
    $db = Database::getConnection();

    echo "=====================================\n";
    echo "       DATABASE SCHEMA CHECK\n";
    echo "=====================================\n\n";

    // Lấy danh sách bảng
    $tables = $db->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);

    foreach ($tables as $table) {
        echo "[OK] Table: {$table}\n";

        // Lấy danh sách cột
        $stmt = $db->query("DESCRIBE `{$table}`");
        $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($columns as $column) {
            echo "    - {$column['Field']} ({$column['Type']})\n";
        }
    }

    echo "\n=====================================\n";
    echo "Schema inspection completed!\n";

} catch (Throwable $e) {
    echo "[ERROR] " . $e->getMessage() . "\n";
    exit(1);
}