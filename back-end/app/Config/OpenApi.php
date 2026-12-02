<?php

declare(strict_types=1);

namespace App\Config;

use OpenApi\Attributes as OA;

#[OA\Info(
    title: 'Company Website API',
    version: '1.0.0',
    description: 'API documentation for Company Website'
)]
#[OA\Server(
    url: 'http://localhost:8000',
    description: 'Local development server'
)]
class OpenApi
{
}