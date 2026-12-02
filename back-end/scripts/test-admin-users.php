<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';
// Keep CLI progress buffered while controller tests exercise HTTP status codes.
ob_start();

use App\Config\Database;
use App\Controllers\AdminUserController;
use App\Repositories\AdminUserRepository;
use App\Repositories\RoleRepository;
use App\Repositories\UserRepository;
use App\Services\AdminUserService;
use App\Services\AuthService;

function check(bool $ok, string $message): void
{
    if (!$ok) throw new RuntimeException($message);
    echo "[PASS] {$message}\n";
}
function rejects(callable $operation, int $code): bool
{
    try { $operation(); } catch (RuntimeException $error) { return $error->getCode() === $code; }
    return false;
}
function response(AdminUserController $controller, ?int $userId, string $method, ?int $id = null): array
{
    $_SESSION = $userId === null ? [] : ['user_id' => $userId];
    http_response_code(200);
    ob_start();
    $controller->handle($method, $id);
    return ['status' => http_response_code(), 'body' => json_decode(ob_get_clean(), true, flags: JSON_THROW_ON_ERROR)];
}

$db = Database::getConnection();
$original = (string) $db->query('SELECT DATABASE()')->fetchColumn();
$testName = 'vesta_users_test_' . bin2hex(random_bytes(6));
if (!preg_match('/^vesta_users_test_[a-f0-9]{12}$/D', $testName)) throw new RuntimeException('Invalid test scope.');
$created = false;
$exitCode = 0;
try {
    $db->exec("CREATE DATABASE `{$testName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $created = true;
    $db->exec("USE `{$testName}`");
    $schema = file_get_contents(dirname(__DIR__) . '/database/schema.sql');
    $schema = preg_replace('/^CREATE DATABASE IF NOT EXISTS company_website\b[\s\S]*?;\s*/m', '', $schema);
    $schema = preg_replace('/^USE company_website;\s*/m', '', $schema);
    if (preg_match('/\b(?:CREATE\s+DATABASE|USE\s+[a-z_])/i', preg_replace('/--[^\r\n]*/', '', $schema))) {
        throw new RuntimeException('Schema would escape the isolated test database.');
    }
    $db->exec($schema);
    $db->exec("INSERT IGNORE INTO roles (name) VALUES ('ADMIN'), ('CUSTOMER')");
    $insert = $db->prepare("INSERT INTO users (role_id,full_name,email,password_hash)
        SELECT id,'Admin','admin@test.invalid',:hash FROM roles WHERE name='ADMIN'");
    $insert->execute(['hash' => password_hash('test-password', PASSWORD_DEFAULT)]);
    $actor = (int) $db->lastInsertId();
    $repository = new AdminUserRepository($db);
    $service = new AdminUserService($db, $repository);
    $base = ['fullName' => 'Customer 100%', 'email' => 'customer@test.invalid', 'phone' => '+84 900000000',
        'role' => 'CUSTOMER', 'status' => 'active', 'password' => 'customer-password'];
    $customer = $service->create($actor, $base);
    $id = (int) $customer['id'];
    $hash = $db->query("SELECT password_hash FROM users WHERE id={$id}")->fetchColumn();
    check(password_verify($base['password'], $hash) && !isset($customer['passwordHash']) && !isset($customer['password_hash']), 'Creation hashes passwords and responses contain no password fields');
    $list = $service->list(['search' => '100%']);
    check(count($list['users']) === 1 && $service->list(['search' => '%'])['pagination']['totalItems'] === 1, 'Search handles literal wildcard characters');
    check($service->list(['role' => 'ADMIN'])['pagination']['totalItems'] === 1
        && $service->list(['search' => '900000000'])['pagination']['totalItems'] === 1, 'Role and phone filters use real stored data');
    check(!str_contains(json_encode($service->list([])), 'password'), 'List output cannot expose stored password hashes');
    check(rejects(fn() => $service->create($actor, $base), 409) && !$db->inTransaction(), 'Duplicate email returns a conflict and rolls back');
    foreach ([['email' => 'invalid'], ['role' => 'SUPERADMIN'], ['status' => 'invalid'], ['fullName' => ''],
        ['phone' => str_repeat('1', 31)], ['password' => 'short'], ['fullName' => ['bad']]] as $invalid) {
        if (!rejects(fn() => $service->create($actor, array_replace($base, $invalid)), 422)) throw new RuntimeException('Validation failed.');
    }
    check(rejects(fn() => $service->list(['page' => 0]), 422) && rejects(fn() => $service->list(['limit' => 999]), 422), 'Invalid fields, roles, statuses, passwords and pagination are rejected');
    $updated = $service->update($actor, $id, array_replace($base, ['fullName' => 'Updated user', 'role' => 'ADMIN', 'status' => 'blocked', 'password' => 'ignored-password']));
    check($updated['role'] === 'ADMIN' && $updated['status'] === 'blocked'
        && $hash === $db->query("SELECT password_hash FROM users WHERE id={$id}")->fetchColumn(), 'Editing changes role/status while preserving the existing password');
    check($service->list(['status' => 'blocked'])['statistics']['restricted'] === 1, 'Statistics and status filter agree');
    $self = ['fullName' => 'Admin', 'email' => 'admin@test.invalid', 'phone' => '', 'role' => 'ADMIN', 'status' => 'active'];
    check(rejects(fn() => $service->update($actor, $actor, array_replace($self, ['status' => 'blocked'])), 409)
        && rejects(fn() => $service->update($actor, $actor, array_replace($self, ['role' => 'CUSTOMER'])), 409)
        && rejects(fn() => $service->delete($actor, $actor), 409), 'An administrator cannot block, demote or delete their own session account');
    check(rejects(fn() => $service->create($id, array_replace($base, ['email' => 'forbidden@test.invalid'])), 403), 'Blocked admins cannot mutate users');
    $service->update($actor, $id, $base);
    check(rejects(fn() => $service->delete($id, $actor), 403), 'Customers cannot mutate users');
    $controller = new AdminUserController($service, new AuthService(new UserRepository(), new RoleRepository()));
    $_GET = [];
    check(response($controller, null, 'GET')['status'] === 401 && response($controller, $id, 'GET')['status'] === 403, 'Controller rejects anonymous and customer requests');
    check(response($controller, $actor, 'GET')['status'] === 200
        && response($controller, $actor, 'GET', $id)['body']['data']['user']['email'] === $base['email'], 'Controller serves admin list and detail');
    $db->exec("INSERT INTO orders (order_code,user_id,customer_name,customer_email,customer_phone,shipping_address)
        VALUES ('TEST-ORDER',{$id},'Customer','customer@test.invalid','0900000000','Test address')");
    check(rejects(fn() => $service->delete($actor, $id), 409) && $service->detail($id)['id'] == $id
        && (int) $db->query('SELECT COUNT(*) FROM orders')->fetchColumn() === 1, 'Deletion preserves accounts and order history when foreign keys restrict it');
    $spare = $service->create($actor, array_replace($base, ['email' => 'spare@test.invalid']));
    $service->delete($actor, (int) $spare['id']);
    check(rejects(fn() => $service->detail((int) $spare['id']), 404), 'An unlinked account can be deleted');
    $service->update($actor, $id, array_replace($base, ['status' => 'blocked']));
    check(response($controller, $id, 'GET')['status'] === 401, 'Blocking an account invalidates its existing session');
    $paged = $service->list(['page' => 999]);
    check($paged['pagination']['currentPage'] === 1 && $service->list(['search' => 'not-found'])['users'] === [], 'Out-of-range pages are clamped and empty results remain valid');
    $more = $db->prepare("INSERT INTO users (role_id,full_name,email,password_hash)
        SELECT id,:name,:email,:hash FROM roles WHERE name='CUSTOMER'");
    for ($index = 1; $index <= 11; $index++) {
        $more->execute(['name' => 'Page user ' . $index, 'email' => "page{$index}@test.invalid", 'hash' => $hash]);
    }
    $first = $service->list(['page' => 1, 'limit' => 10]);
    $second = $service->list(['page' => 2, 'limit' => 10]);
    check(count($first['users']) === 10 && count($second['users']) === 3
        && array_intersect(array_column($first['users'], 'id'), array_column($second['users'], 'id')) === [],
        'Database pagination returns distinct rows on successive pages');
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
ob_end_flush();
exit($exitCode);
