<?php

declare(strict_types=1);

/**
 * Sinh public/openapi.yaml từ các attribute #[OA\...] trong app/.
 * Gọi thẳng Generator để không phụ thuộc symfony/console (vendor/bin/openapi
 * cần PHP 8.4). Chạy: composer docs:openapi
 */

require dirname(__DIR__) . '/vendor/autoload.php';

$root = dirname(__DIR__);
$openapi = (new \OpenApi\Generator())->generate([$root . '/app']);

if ($openapi === null) {
    fwrite(STDERR, "Không sinh được tài liệu OpenAPI.\n");
    exit(1);
}

$target = $root . '/public/openapi.yaml';
file_put_contents($target, $openapi->toYaml());
echo "Đã ghi {$target}\n";
