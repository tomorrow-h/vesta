<?php

declare(strict_types=1);

use App\Config\Database;

$root = dirname(__DIR__);
require $root . '/vendor/autoload.php';

function executeSqlFile(PDO $db, string $sql): void
{
    // MySQL native prepares accept a single statement per query.
    $db->setAttribute(PDO::ATTR_EMULATE_PREPARES, true);
    $result = $db->query($sql);
    // Surface errors from every statement in a multi-statement SQL file.
    while ($result->nextRowset()) {
    }
}

function readDump(string $path, string $database, bool $includesSchema): string
{
    $sql = file_get_contents($path);
    if ($sql === false) {
        throw new RuntimeException('Cannot read ' . basename($path) . '.');
    }

    $prefix = $includesSchema ? 'CREATE DATABASE IF NOT EXISTS company_website\b[^;]*;\s*' : '';
    $replacement = $includesSchema
        ? "CREATE DATABASE IF NOT EXISTS `$database` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\nUSE `$database`;"
        : "USE `$database`;";
    $sql = preg_replace('/^(?:--[^\r\n]*\R|\s)*\K' . $prefix . 'USE company_website;/i', $replacement, $sql, 1, $matches);
    if ($matches !== 1) {
        throw new RuntimeException('Unexpected database header in ' . basename($path) . '.');
    }

    return $sql;
}

$stage = 'configuration';
$db = null;
try {
    $db = Database::connectToServer();
    $database = $_ENV['DB_NAME'] ?? 'company_website';
    if (!preg_match('/\A[a-zA-Z0-9_-]{1,64}\z/', $database)) {
        throw new RuntimeException('DB_NAME must be 1 to 64 characters and contain only letters, digits, underscores and hyphens.');
    }
    $schema = readDump($root . '/database/schema.sql', $database, includesSchema: true);
    $seed = readDump($root . '/database/seed.sql', $database, includesSchema: false);

    $lock = $db->prepare('SELECT GET_LOCK(?, 0)');
    $lock->execute(['vesta_db_setup_' . sha1($database)]);
    if ((int) $lock->fetchColumn() !== 1) {
        throw new RuntimeException("Database setup is already running for $database.");
    }
    $lock->closeCursor();

    $tables = $db->prepare('SELECT TABLE_NAME, TABLE_TYPE FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?');
    $tables->execute([$database]);
    $objects = $tables->fetchAll(PDO::FETCH_KEY_PAIR);
    $tables->closeCursor();

    if ($objects !== []) {
        preg_match_all('/^CREATE TABLE `([a-zA-Z0-9_]+)`/mi', $schema, $matches);
        $baseTables = array_keys($objects, 'BASE TABLE', true);
        if (in_array('app_seed_runs', $baseTables, true) && array_diff($matches[1], $baseTables) === []) {
            // These completion keys are included in the bundled seed snapshot.
            $completed = $db->query(
                "SELECT COUNT(*) FROM `$database`.app_seed_runs
                 WHERE seed_key IN ('vesta-catalog-business-v1', 'vesta-content-v1') AND completed_at IS NOT NULL"
            );
            if ((int) $completed->fetchColumn() === 2) {
                echo "Database $database is already ready (schema and seed detected).\n";
                exit(0);
            }
        }

        throw new RuntimeException("Database $database contains tables or views but the full schema and seed could not be confirmed. Use an empty database.");
    }

    $stage = 'schema.sql';
    executeSqlFile($db, $schema);

    $stage = 'seed.sql';
    $db->beginTransaction();
    executeSqlFile($db, $seed);
    $db->commit();

    echo "Database $database is ready (schema.sql + seed.sql).\n";
} catch (Throwable $error) {
    if ($db?->inTransaction()) {
        $db->rollBack();
    }
    // SQL errors can include values from the private snapshot.
    $message = $error instanceof PDOException ? 'MySQL error ' . $error->getCode() . '.' : $error->getMessage();
    fwrite(STDERR, "Setup failed during $stage: $message\n");
    exit(1);
}
