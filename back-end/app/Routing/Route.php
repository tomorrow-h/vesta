<?php

declare(strict_types=1);

namespace App\Routing;

use Attribute;

#[Attribute(Attribute::TARGET_METHOD | Attribute::IS_REPEATABLE)]
final class Route
{
    /**
     * Declare an HTTP route handled by a controller method.
     *
     * @param string $method The HTTP method.
     * @param string $path The URL template, including named placeholders.
     * @param array<string, string> $where Optional regular expressions for placeholders.
     */
    public function __construct(
        public string $method,
        public string $path,
        public array $where = []
    ) {}
}
