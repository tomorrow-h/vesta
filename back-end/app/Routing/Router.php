<?php

declare(strict_types=1);

namespace App\Routing;

use LogicException;

final class Router
{
    /**
     * Initialize routing with controller instances and compiled definitions.
     *
     * @param array<string, object> $controllers Controller instances, keyed by class name.
     * @param array<string, mixed> $routes Precompiled route table.
     */
    public function __construct(
        private array $controllers,
        private array $routes
    ) {}

    /**
     * Dispatch one HTTP request to a matching controller method.
     *
     * @param string $method The request's HTTP method.
     * @param string $path The request path without its query string.
     * @return bool True when a route was matched; otherwise false.
     */
    public function dispatch(string $method, string $path): bool
    {
        $handler = $this->routes['static'][$method][$path] ?? null;

        if ($handler !== null) {
            [$class, $action] = $handler;
            $this->invoke($class, $action);
            return true;
        }

        foreach ($this->routes['dynamic'][$method] ?? [] as [$pattern, $class, $action, $types]) {
            if (preg_match($pattern, $path, $matches) !== 1) {
                continue;
            }

            $args = [];

            foreach ($types as $name => $type) {
                $value = $matches[$name];
                $args[$name] = $type === 'int' ? (int) $value : $value;
            }

            $this->invoke($class, $action, $args);
            return true;
        }

        return false;
    }

    /**
     * Invoke a compiled controller action.
     *
     * @param string $class Controller class name.
     * @param string $action Public controller method name.
     * @param array<string, mixed> $arguments Named route arguments.
     * @return void
     */
    private function invoke(string $class, string $action, array $arguments = []): void
    {
        $controller = $this->controllers[$class] ?? null;

        if ($controller === null) {
            throw new LogicException("Controller not registered: {$class}");
        }

        $controller->$action(...$arguments);
    }
}
