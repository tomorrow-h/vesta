<?php

declare(strict_types=1);

namespace App\Config;

use InvalidArgumentException;

/** Shared settings for the local PHP development server. DB_PORT is unrelated. */
final class Server
{
    private function __construct(public readonly string $host, public readonly int $port)
    {
    }

    public static function fromEnvironment(array $environment): self
    {
        $host = trim((string) ($environment['BACKEND_HOST'] ?? '127.0.0.1'));
        $port = trim((string) ($environment['BACKEND_PORT'] ?? '8000'));
        $isIp = filter_var($host, FILTER_VALIDATE_IP) !== false;
        $isHostname = preg_match('/^(?=.{1,253}$)[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/iD', $host) === 1;
        if (!$isIp && (!$isHostname || str_contains($host, '..'))) {
            throw new InvalidArgumentException('BACKEND_HOST must be an IP address or hostname, without a URL or port.');
        }
        if (!ctype_digit($port) || (int) $port < 1 || (int) $port > 65535) {
            throw new InvalidArgumentException('BACKEND_PORT must be an integer from 1 to 65535.');
        }

        return new self($host, (int) $port);
    }

    public function listenAddress(): string
    {
        $host = str_contains($this->host, ':') ? '[' . $this->host . ']' : $this->host;

        return $host . ':' . $this->port;
    }

    public function origin(): string
    {
        $host = match ($this->host) {
            '0.0.0.0' => '127.0.0.1',
            '::' => '::1',
            default => $this->host,
        };
        $host = str_contains($host, ':') ? '[' . $host . ']' : $host;

        return 'http://' . $host . ':' . $this->port;
    }
}
