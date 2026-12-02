<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';

use App\Config\Server;

$default = Server::fromEnvironment([]);
if ($default->listenAddress() !== '127.0.0.1:8000') {
    throw new RuntimeException('Unexpected default development address.');
}
foreach ([
    [['BACKEND_HOST' => 'localhost', 'BACKEND_PORT' => '9010'], 'localhost:9010', 'http://localhost:9010'],
    [['BACKEND_HOST' => '::1', 'BACKEND_PORT' => '9011'], '[::1]:9011', 'http://[::1]:9011'],
    [['BACKEND_HOST' => '0.0.0.0', 'BACKEND_PORT' => '9012'], '0.0.0.0:9012', 'http://127.0.0.1:9012'],
] as [$environment, $listen, $origin]) {
    $server = Server::fromEnvironment($environment);
    if ($server->listenAddress() !== $listen || $server->origin() !== $origin) {
        throw new RuntimeException('Configured host/port was not respected.');
    }
}
foreach (['', '0', '65536', '-1', '80.5', '8e3', '8000 --flag'] as $port) {
    try {
        Server::fromEnvironment(['BACKEND_PORT' => $port]);
    } catch (InvalidArgumentException) {
        continue;
    }
    throw new RuntimeException('An invalid port was accepted.');
}
foreach (['http://localhost', 'localhost:8000', '--help', 'a b', 'a..b'] as $host) {
    try {
        Server::fromEnvironment(['BACKEND_HOST' => $host]);
    } catch (InvalidArgumentException) {
        continue;
    }
    throw new RuntimeException('An invalid host was accepted.');
}
echo "[PASS] Defaults, configured ports, IPv6, wildcard binding and invalid settings\n";
