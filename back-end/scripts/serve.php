<?php

declare(strict_types=1);

use App\Config\Server;
use Dotenv\Dotenv;

require_once dirname(__DIR__) . '/vendor/autoload.php';

try {
    $root = dirname(__DIR__);
    Dotenv::createImmutable($root)->safeLoad();
    $server = Server::fromEnvironment($_ENV + $_SERVER);
    $arguments = array_slice($argv, 1);

    if ($arguments === ['--print-config']) {
        echo json_encode([
            'host' => $server->host,
            'port' => $server->port,
            'listen' => $server->listenAddress(),
            'origin' => $server->origin(),
        ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n";
        exit(0);
    }
    if ($arguments !== []) {
        throw new InvalidArgumentException('Configure BACKEND_HOST/BACKEND_PORT in be/.env; CLI port overrides are not supported.');
    }

    echo 'Backend: ' . $server->origin() . "\n";
    echo "Configuration: be/.env (BACKEND_HOST, BACKEND_PORT). Stop with Ctrl+C.\n";
    $process = proc_open([
        PHP_BINARY, '-S', $server->listenAddress(), '-t', $root . '/public', $root . '/public/index.php',
    ], [0 => STDIN, 1 => STDOUT, 2 => STDERR], $pipes, $root, null, ['bypass_shell' => true]);
    if (!is_resource($process)) {
        throw new RuntimeException('Could not start the PHP development server.');
    }
    // PHP reports an error when this exact port is occupied; never pick another.
    exit(proc_close($process));
} catch (Throwable $exception) {
    fwrite(STDERR, '[ERROR] ' . $exception->getMessage() . "\n");
    exit(1);
}
