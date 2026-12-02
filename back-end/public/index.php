<?php

declare(strict_types=1);

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if ($uri === '/swagger' || $uri === '/swagger/') {
    $swaggerFile = __DIR__ . '/swagger/index.html';

    if (is_file($swaggerFile)) {
        header('Content-Type: text/html; charset=utf-8');
        readfile($swaggerFile);
        exit;
    }
}

if ($uri === '/openapi.yaml') {
    $openApiFile = __DIR__ . '/openapi.yaml';

    if (is_file($openApiFile)) {
        header('Content-Type: application/yaml; charset=utf-8');
        readfile($openApiFile);
        exit;
    }
}

$file = __DIR__ . $uri;

if ($uri !== '/' && is_file($file)) {
    return false;
}

use App\Routing\Router;
use App\Controllers\AuthController;
use App\Repositories\UserRepository;
use App\Repositories\RoleRepository;
use App\Services\AuthService;
use App\Controllers\ProductController;
use App\Controllers\MediaUploadController;
use App\Repositories\ProductRepository;
use App\Repositories\ProductImageRepository;
use App\Services\ProductService;
use App\Services\CloudinaryService;
use App\Controllers\CategoryController;
use App\Repositories\CategoryRepository;
use App\Services\CategoryService;
use App\Controllers\CategoryAttributeController;
use App\Repositories\CategoryAttributeRepository;
use App\Repositories\ProductAttributeValueRepository;
use App\Services\CategoryAttributeService;
use App\Controllers\CartController;
use App\Repositories\CartRepository;
use App\Repositories\CartItemRepository;
use App\Services\CartService;
use App\Repositories\OrderRepository;
use App\Repositories\OrderItemRepository;
use App\Services\OrderService;
use App\Controllers\OrderController;
use App\Controllers\ContactController;
use App\Repositories\ContactMessageRepository;
use App\Services\ContactService;
use App\Controllers\FAQController;
use App\Repositories\FAQRepository;
use App\Services\FAQService;
use App\Controllers\PageContentController;
use App\Repositories\PageContentRepository;
use App\Services\PageContentService;

use App\Controllers\NewsController;
use App\Controllers\NewsCategoryController;
use App\Controllers\CommentController;
use App\Repositories\NewsRepository;
use App\Repositories\NewsCategoryRepository;
use App\Repositories\CommentRepository;
use App\Controllers\ProductReviewController;
use App\Repositories\ProductReviewRepository;
use App\Services\ProductReviewService;

require_once dirname(__DIR__) . '/vendor/autoload.php';
Dotenv\Dotenv::createImmutable(dirname(__DIR__))->safeLoad();

header('Content-Type: application/json; charset=utf-8');

// CORS Configuration
$allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
];

$frontendUrl = $_ENV['FRONTEND_URL'] ?? null;

if ($frontendUrl) {
    $allowedOrigins[] = rtrim($frontendUrl, '/');
}

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: {$origin}");
    header('Access-Control-Allow-Credentials: true');
    header('Vary: Origin');
}

header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, Accept');
header('Access-Control-Max-Age: 86400');

// Preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$db = require dirname(__DIR__) . '/bootstrap.php';

// Khởi tạo dependency

/*---------User,Role-----------*/
$userRepository = new UserRepository($db);
$roleRepository = new RoleRepository($db);
$authService = new AuthService(
    $userRepository,
    $roleRepository
);
$authController = new AuthController($authService);
$adminUserController = new \App\Controllers\AdminUserController(
    new \App\Services\AdminUserService($db, new \App\Repositories\AdminUserRepository($db)),
    $authService
);

/*---------Category-----------*/
$categoryRepository = new CategoryRepository($db);
$categoryService = new CategoryService($categoryRepository);
$categoryController = new CategoryController(
    $categoryService,
    $authService,
    $roleRepository
);

/*---------Category Attributes-----------*/
$categoryAttributeRepository = new CategoryAttributeRepository($db);
$productAttributeValueRepository = new ProductAttributeValueRepository($db);
$categoryAttributeService = new CategoryAttributeService(
    $categoryAttributeRepository,
    $productAttributeValueRepository,
    $categoryRepository
);
$categoryAttributeController = new CategoryAttributeController(
    $categoryAttributeService,
    $authService,
    $roleRepository
);


/*---------Product-----------*/
$productRepository = new ProductRepository($db);
$productImageRepository = new ProductImageRepository($db);
$cloudinaryService = new CloudinaryService();
$productService = new ProductService(
    $productRepository,
    $productImageRepository,
    $cloudinaryService,
    $categoryAttributeService
);
$productController = new ProductController(
    $productService,
    $authService,
    $roleRepository
);
$mediaUploadController = new MediaUploadController(
    $cloudinaryService,
    $authService,
    $roleRepository
);

/*---------Cart-----------*/
$cartRepository = new CartRepository($db);
$cartItemRepository = new CartItemRepository($db);
$cartService = new CartService(
    $db,
    $cartRepository,
    $cartItemRepository
);
$cartController = new CartController(
    $cartService,
    $authService,
    $roleRepository
);

/*---------Order-----------*/
$orderRepository = new OrderRepository($db);
$orderItemRepository = new OrderItemRepository($db);
$orderService = new OrderService(
    $orderRepository,
    $orderItemRepository,
    $cartRepository,
    $cartItemRepository,
    $productRepository
);
$orderController = new OrderController(
    $orderService,
    $authService,
    $roleRepository
);

$contactController = new ContactController(
    new ContactService(new ContactMessageRepository($db)), $authService, $roleRepository
);
$faqController = new FAQController(
    new FAQService(new FAQRepository($db)), $authService, $roleRepository
);

$pageController = new PageContentController(
    new PageContentService(new PageContentRepository($db)), $authService, $roleRepository
);
$newsRepository = new NewsRepository($db);
$newsCategories = new NewsCategoryRepository($db);
$newsController = new NewsController($newsRepository, $newsCategories, $authService, $roleRepository);
$newsCategoryController = new NewsCategoryController($newsCategories, $authService, $roleRepository);
$commentController = new CommentController(
    new CommentRepository($db), $newsRepository, $userRepository, $authService, $roleRepository
);

$productReviewController = new ProductReviewController(
    new ProductReviewService(new ProductReviewRepository($db), $productRepository), $authService, $roleRepository
);

// Lấy method và URI
$method = $_SERVER['REQUEST_METHOD'];
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

// Dispatch using precompiled route definitions.
try {
    $routes = require dirname(__DIR__) . '/var/cache/routes.php';
    $router = new Router([
        AuthController::class => $authController,
        \App\Controllers\AdminUserController::class => $adminUserController,
        CategoryController::class => $categoryController,
        CategoryAttributeController::class => $categoryAttributeController,
        ProductController::class => $productController,
        MediaUploadController::class => $mediaUploadController,
        CartController::class => $cartController,
        OrderController::class => $orderController,
        ContactController::class => $contactController,
        FAQController::class => $faqController,
        PageContentController::class => $pageController,
        NewsController::class => $newsController,
        NewsCategoryController::class => $newsCategoryController,
        CommentController::class => $commentController,
        ProductReviewController::class => $productReviewController,
    ], $routes);

    if (!$router->dispatch($method, $uri)) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'API endpoint không tồn tại.',
            'data' => (object) [],
        ], JSON_UNESCAPED_UNICODE);
    }
} catch (Throwable $e) {
    error_log($e->__toString());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Đã xảy ra lỗi máy chủ.',
        'data' => (object) [],
    ], JSON_UNESCAPED_UNICODE);
}
