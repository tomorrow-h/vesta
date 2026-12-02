<?php

declare(strict_types=1);

use App\Routing\Route;

require dirname(__DIR__) . '/vendor/autoload.php';

$routes = ['static' => [], 'dynamic' => []];
$seen = [];

foreach (glob(dirname(__DIR__) . '/app/Controllers/*Controller.php') as $file) {
	$class = 'App\\Controllers\\' . basename($file, '.php');
	$reflection = new ReflectionClass($class);

	foreach ($reflection->getMethods(ReflectionMethod::IS_PUBLIC) as $action) {
		foreach ($action->getAttributes(Route::class) as $attribute) {
			$route = $attribute->newInstance();
			$verb = strtoupper($route->method);
			$path = $route->path;
			$key = $verb . ' ' . $path;

			if (isset($seen[$key])) {
				throw new LogicException("Duplicate route: {$key}");
			}

			$seen[$key] = true;

			if (!preg_match('~^/[A-Za-z0-9_/{}.-]*$~', $path)) {
				throw new LogicException("Invalid route path: {$key}");
			}

			$parameters = [];
			$parts = [];

			foreach (explode('/', ltrim($path, '/')) as $part) {
				if (preg_match('/^\{([a-zA-Z_][a-zA-Z_0-9]*)\}$/', $part, $matches)) {
					$name = $matches[1];
					$parameter = $action->getParameters();
					$matched = null;

					foreach ($parameter as $item) {
						if ($item->getName() === $name) {
							$matched = $item;
							break;
						}
					}

					if ($matched === null) {
						throw new LogicException("Missing parameter {$name}: {$key}");
					}

					$type = $matched->getType();

					if (!$type instanceof ReflectionNamedType || !in_array($type->getName(), ['int', 'string'], true)) {
						throw new LogicException("Route parameter {$name} must be int or string: {$key}");
					}

					$parameters[$name] = $type->getName();
					$pattern = $route->where[$name] ?? ($type->getName() === 'int' ? '[0-9]+' : '[^/]+');

					if (str_contains($pattern, '~') || str_contains($pattern, '(?P<')) {
						throw new LogicException("Unsupported route constraint: {$key}");
					}

					$parts[] = '(?P<' . $name . '>' . $pattern . ')';
				} elseif (str_contains($part, '{') || str_contains($part, '}')) {
					throw new LogicException("Invalid route segment: {$key}");
				} else {
					$parts[] = preg_quote($part, '~');
				}
			}

			foreach ($route->where as $name => $_) {
				if (!array_key_exists($name, $parameters)) {
					throw new LogicException("Unknown route constraint {$name}: {$key}");
				}
			}

			foreach ($action->getParameters() as $item) {
				if (!$item->isOptional() && !array_key_exists($item->getName(), $parameters)) {
					throw new LogicException("Unbound action parameter {$item->getName()}: {$key}");
				}
			}

			if ($parameters === []) {
				$routes['static'][$verb][$path] = [$class, $action->getName()];
			} else {
				$regex = '~^/' . implode('/', $parts) . '$~D';
				$routes['dynamic'][$verb][] = [$regex, $class, $action->getName(), $parameters];
			}
		}
	}
}

$target = dirname(__DIR__) . '/var/cache/routes.php';

if (!is_dir(dirname($target)) && !mkdir(dirname($target), 0775, true) && !is_dir(dirname($target))) {
	throw new RuntimeException('Could not create route cache directory.');
}

$php = "<?php\n\nreturn " . var_export($routes, true) . ";\n";

if (file_put_contents($target, $php, LOCK_EX) === false) {
	throw new RuntimeException('Could not write compiled routes.');
}

$count = count($seen);
echo "Compiled {$count} routes into {$target}\n";
