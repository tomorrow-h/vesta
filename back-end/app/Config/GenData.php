<?php

declare(strict_types=1);

namespace App\Config;

use DateTimeImmutable;
use DateTimeZone;
use LogicException;
use PDO;
use PDOException;
use RuntimeException;

/** Development sample data. Existing business records are never updated. */
final class GenData
{
    public const VERSION = 'vesta-catalog-business-v1';

    /** Home, Contact, News, Comment, Product Review. Tách version để DB đã seed v1 vẫn nhận thêm dữ liệu này. */
    public const CONTENT_VERSION = 'vesta-content-v1';

    /** @var string[] */
    private const VERSIONS = [self::VERSION, self::CONTENT_VERSION];

    public function __construct(private PDO $db)
    {
    }

    /** Run before the initializer transaction: MySQL DDL commits implicitly. */
    public function prepare(): bool
    {
        if (!filter_var($_ENV['GENERATE_SAMPLE_DATA'] ?? 'false', FILTER_VALIDATE_BOOL)) {
            return false;
        }

        if ($this->db->inTransaction()) {
            throw new LogicException('Prepare sample data before starting a transaction.');
        }

        try {
            $find = $this->db->prepare('SELECT completed_at FROM app_seed_runs WHERE seed_key = :seed_key');
            foreach (self::VERSIONS as $version) {
                $find->execute(['seed_key' => $version]);
                $completed = $find->fetchColumn();
                if ($completed === false || $completed === null) {
                    return true;
                }
            }

            return false;
        } catch (PDOException $exception) {
            if ($exception->getCode() !== '42S02') {
                throw $exception;
            }
        }

        $this->db->exec(
            'CREATE TABLE IF NOT EXISTS app_seed_runs (
                seed_key VARCHAR(120) NOT NULL PRIMARY KEY,
                completed_at DATETIME NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'
        );

        return true;
    }

    /** Called inside Initializer's transaction, after roles and admin exist. */
    public function generate(): void
    {
        if (!$this->db->inTransaction()) {
            throw new LogicException('Generate sample data inside the initializer transaction.');
        }

        $runBusiness = $this->claim(self::VERSION);
        $runContent = $this->claim(self::CONTENT_VERSION);
        if (!$runBusiness && !$runContent) {
            return;
        }

        $adminId = $this->db->query(
            "SELECT u.id FROM users u JOIN roles r ON r.id = u.role_id
             WHERE r.name = 'ADMIN' ORDER BY u.id LIMIT 1"
        )->fetchColumn();
        $customerRole = $this->db->query("SELECT id FROM roles WHERE name = 'CUSTOMER' LIMIT 1")->fetchColumn();

        if ($adminId === false || $customerRole === false) {
            throw new RuntimeException('Initialize ADMIN and CUSTOMER roles before generating data.');
        }

        if ($runBusiness) {
            $categories = $this->categories();
            $products = $this->products($categories, (int) $adminId);
            $customers = $this->customers((int) $customerRole);
            $this->carts($customers, $products);
            $this->orders($customers, $products);
            $this->finish(self::VERSION);
        }

        if ($runContent) {
            $this->pages((int) $adminId);
            $posts = $this->news((int) $adminId);
            $reviewers = $this->reviewers((int) $customerRole);
            $this->comments($posts, $reviewers);
            $this->productReviews($reviewers);
            $this->contacts((int) $adminId);
            $this->finish(self::CONTENT_VERSION);
        }
    }

    /** Lock one seed version; serialize concurrent first requests. Returns true when it still has to run. */
    private function claim(string $version): bool
    {
        $claim = $this->db->prepare('INSERT IGNORE INTO app_seed_runs (seed_key) VALUES (:seed_key)');
        $claim->execute(['seed_key' => $version]);
        $lock = $this->db->prepare('SELECT completed_at FROM app_seed_runs WHERE seed_key = :seed_key FOR UPDATE');
        $lock->execute(['seed_key' => $version]);

        $completed = $lock->fetchColumn();
        if ($completed === false) {
            throw new RuntimeException('Sample-data version lock is missing.');
        }

        return $completed === null;
    }

    private function finish(string $version): void
    {
        $finish = $this->db->prepare('UPDATE app_seed_runs SET completed_at = NOW() WHERE seed_key = :seed_key');
        $finish->execute(['seed_key' => $version]);
    }

    // ---------------------------------------------------------------
    // Home / Contact / News / Comment / Product Review
    // ---------------------------------------------------------------

    private function pages(int $adminId): void
    {
        foreach (SampleContent::pages() as $key => [$title, $content, $image]) {
            // Không ghi đè nội dung admin đã chỉnh.
            $this->ensure('page_contents', ['page_key' => $key], [
                'title' => $title, 'content' => $content, 'image_path' => $image,
                'status' => 'published', 'updated_by' => $adminId,
            ]);
        }
    }

    /** @return array<string, array> Bài viết theo slug. */
    private function news(int $adminId): array
    {
        $categories = [];
        foreach (SampleContent::NEWS_CATEGORIES as $index => [$slug, $name, $description]) {
            $categories[$slug] = $this->ensure('news_categories', ['slug' => $slug], [
                'name' => $name, 'description' => $description, 'sort_order' => $index, 'status' => 'active',
            ])['record'];
        }

        $now = new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh'));
        $posts = [];
        foreach (SampleContent::news() as [$slug, $category, $title, $summary, $content, $image, $status, $daysAgo]) {
            $date = $now->modify("-{$daysAgo} days")->setTime(9, 0)->format('Y-m-d H:i:s');
            $posts[$slug] = $this->ensure('news', ['slug' => $slug], [
                'category_id' => $categories[$category]['id'], 'author_id' => $adminId,
                'title' => $title, 'summary' => $summary, 'content' => $content,
                'thumbnail_image' => SampleContent::IMAGES[$image],
                'meta_title' => $title . ' | VESTA', 'meta_description' => $summary,
                'status' => $status, 'published_at' => $status === 'published' ? $date : null,
            ])['record'];
        }

        return $posts;
    }

    private function reviewers(int $roleId): array
    {
        $users = [];
        foreach (SampleContent::REVIEWERS as $index => [$email, $name]) {
            $users[] = $this->ensure('users', ['email' => $email], [
                'role_id' => $roleId, 'full_name' => $name,
                'password_hash' => password_hash(bin2hex(random_bytes(24)), PASSWORD_DEFAULT),
                'phone' => '09000000' . str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT), 'status' => 'active',
            ])['record'];
        }

        return $users;
    }

    private function comments(array $posts, array $reviewers): void
    {
        $now = new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh'));
        foreach (SampleContent::COMMENTS as [$slug, $reviewer, $content, $status, $hoursAgo]) {
            if (!isset($posts[$slug])) {
                continue;
            }
            // Natural key: bài viết + người gửi + nội dung.
            $this->ensure('comments', [
                'news_id' => $posts[$slug]['id'], 'user_id' => $reviewers[$reviewer]['id'], 'content' => $content,
            ], [
                'status' => $status,
                'created_at' => $now->modify("-{$hoursAgo} hours")->format('Y-m-d H:i:s'),
            ]);
        }
    }

    private function productReviews(array $reviewers): void
    {
        // DB tạo trước khi có bảng product_reviews: bỏ qua thay vì làm hỏng cả lượt seed.
        if ($this->db->query("SHOW TABLES LIKE 'product_reviews'")->fetchColumn() === false) {
            return;
        }

        $products = $this->db->query(
            "SELECT id FROM products WHERE status = 'published' ORDER BY id LIMIT 6"
        )->fetchAll(PDO::FETCH_COLUMN);
        if ($products === []) {
            return;
        }

        $now = new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh'));
        foreach ($products as $productIndex => $productId) {
            // Mỗi sản phẩm nhận 5 đánh giá khác nhau, lệch vị trí để dữ liệu không giống hệt nhau.
            for ($offset = 0; $offset < 5; $offset++) {
                [$reviewer, $rating, $content, $status, $hoursAgo] =
                    SampleContent::REVIEWS[($productIndex * 3 + $offset) % count(SampleContent::REVIEWS)];
                $reviewer = ($reviewer + $productIndex) % count($reviewers);
                $this->ensure('product_reviews', [
                    'product_id' => (int) $productId, 'user_id' => $reviewers[$reviewer]['id'],
                ], [
                    'rating' => $rating, 'content' => $content, 'status' => $status,
                    'created_at' => $now->modify('-' . ($hoursAgo + $productIndex * 5) . ' hours')->format('Y-m-d H:i:s'),
                ]);
            }
        }
    }

    private function contacts(int $adminId): void
    {
        $now = new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh'));
        foreach (SampleContent::CONTACTS as [$name, $email, $phone, $subject, $message, $status, $reply, $hoursAgo]) {
            $created = $now->modify("-{$hoursAgo} hours");
            $this->ensure('contact_messages', ['email' => $email, 'subject' => $subject], [
                'full_name' => $name, 'phone' => $phone, 'message' => $message, 'status' => $status,
                'admin_reply' => $reply, 'replied_by' => $reply ? $adminId : null,
                'replied_at' => $reply ? $created->modify('+3 hours')->format('Y-m-d H:i:s') : null,
                'created_at' => $created->format('Y-m-d H:i:s'),
            ]);
        }
    }

    private function categories(): array
    {
        $result = [];
        foreach ([['sofa', 'Sofa'], ['ban-an', 'Bàn ăn'], ['giuong-ngu', 'Giường ngủ']] as $index => [$slug, $name]) {
            $category = $this->ensure('categories', ['slug' => $slug], [
                'name' => $name,
                'description' => 'Danh mục nội thất VESTA.',
                'status' => 'active',
                'sort_order' => $index,
            ]);
            $result[] = $category['record'];

            // Do not add or alter attributes on the user's existing categories.
            if ($category['created']) {
                foreach ([['material', 'Chất liệu', 'select', null, '["Gỗ tự nhiên","Vải bố","Da công nghiệp"]'], ['width', 'Chiều rộng', 'number', 'cm', null]] as $sort => [$code, $label, $type, $unit, $options]) {
                    $this->ensure('category_attributes', ['category_id' => $category['record']['id'], 'code' => $code], [
                        'name' => $label, 'data_type' => $type, 'unit' => $unit,
                        'options' => $options, 'is_required' => 0, 'sort_order' => $sort,
                    ]);
                }
            }
        }

        return $result;
    }

    private function products(array $categories, int $adminId): array
    {
        $names = [
            ['Sofa Vesta Nordic', 7900000], ['Sofa góc Vesta Family', 12900000], ['Sofa đơn Vesta Cozy', 3500000],
            ['Bàn ăn Vesta Oak', 6500000], ['Bộ bàn ăn Vesta Family', 11900000], ['Bàn ăn Vesta Compact', 4200000],
            ['Giường Vesta Natural', 8900000], ['Giường Vesta Modern', 10500000], ['Giường Vesta Studio', 5900000],
        ];
        $result = [];
        foreach ($names as $index => [$name, $price]) {
            $number = str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT);
            $category = $categories[intdiv($index, 3)];
            $product = $this->ensure('products', ['sku' => 'DEMO-VESTA-' . $number], [
                'category_id' => $category['id'], 'name' => $name, 'slug' => 'demo-vesta-' . $number,
                'short_description' => 'Sản phẩm mẫu phục vụ kiểm thử giao diện VESTA.',
                'description' => 'Dữ liệu mẫu được tạo bởi GenData; có thể chỉnh sửa hoặc xoá trong trang quản trị.',
                'price' => $price, 'stock_quantity' => 10 + $index * 3,
                'status' => $index === 8 ? 'inactive' : ($index % 3 === 2 ? 'draft' : 'published'),
                'created_by' => $adminId, 'updated_by' => $adminId,
            ]);
            $row = $product['record'];

            if ($product['created']) {
                $attributes = $this->db->prepare('SELECT * FROM category_attributes WHERE category_id = :id ORDER BY id');
                $attributes->execute(['id' => $category['id']]);
                foreach ($attributes->fetchAll(PDO::FETCH_ASSOC) as $attribute) {
                    $options = json_decode((string) ($attribute['options'] ?? 'null'), true);
                    $value = match ($attribute['data_type']) {
                        'number' => '120',
                        'boolean' => '0',
                        'select' => is_array($options) && isset($options[0]) ? (string) $options[0] : 'Mẫu',
                        default => 'Mẫu',
                    };
                    $this->ensure('product_attribute_values', ['product_id' => $row['id'], 'attribute_id' => $attribute['id']], ['value' => $value]);
                }
            }

            if ($row['status'] === 'published') {
                $result[] = $row;
            }
        }

        if ($result === []) {
            throw new RuntimeException('No published sample products are available for sample orders.');
        }

        return $result;
    }

    private function customers(int $roleId): array
    {
        $customers = [];
        for ($number = 1; $number <= 3; $number++) {
            $customers[] = $this->ensure('users', ['email' => "demo.customer.{$number}@vesta.example.invalid"], [
                'role_id' => $roleId, 'full_name' => "Khách hàng mẫu {$number}",
                // No shared/default password or real email address is introduced.
                'password_hash' => password_hash(bin2hex(random_bytes(24)), PASSWORD_DEFAULT),
                'phone' => '000000000' . $number, 'status' => 'active',
            ])['record'];
        }

        return $customers;
    }

    private function carts(array $customers, array $products): void
    {
        foreach ($customers as $index => $customer) {
            $cart = $this->ensure('carts', ['user_id' => $customer['id']], []);
            if ($cart['created'] && $index < 2) {
                $this->ensure('cart_items', ['cart_id' => $cart['record']['id'], 'product_id' => $products[$index % count($products)]['id']], ['quantity' => $index + 1]);
            }
        }
    }

    private function orders(array $customers, array $products): void
    {
        $statuses = ['pending', 'confirmed', 'processing', 'shipped', 'completed', 'cancelled'];
        $now = new DateTimeImmutable('now', new DateTimeZone('Asia/Ho_Chi_Minh'));
        for ($index = 0; $index < 12; $index++) {
            $customer = $customers[$index % count($customers)];
            $first = $products[$index % count($products)];
            $second = $products[($index + 1) % count($products)];
            $items = [[$first, 1], [$second, 2]];
            $subtotal = array_sum(array_map(fn (array $item): int => $this->cents($item[0]['price']) * $item[1], $items));
            $status = $statuses[$index % count($statuses)];
            $order = $this->ensure('orders', ['order_code' => 'DEMO-VESTA-' . str_pad((string) ($index + 1), 4, '0', STR_PAD_LEFT)], [
                'user_id' => $customer['id'], 'customer_name' => $customer['full_name'],
                'customer_email' => $customer['email'], 'customer_phone' => $customer['phone'] ?? '0000000000',
                'shipping_address' => 'Địa chỉ giao hàng mẫu VESTA', 'customer_note' => 'Đơn hàng mẫu phục vụ kiểm thử.',
                'subtotal' => $this->money($subtotal), 'shipping_fee' => '30000.00', 'discount_amount' => '0.00',
                'total_amount' => $this->money($subtotal + 3000000), 'payment_method' => 'cod',
                'payment_status' => in_array($status, ['shipped', 'completed'], true) ? 'paid' : 'unpaid',
                'order_status' => $status, 'placed_at' => $now->modify('-' . ($index * 2 + 1) . ' days')->format('Y-m-d H:i:s'),
            ]);

            if (!$order['created']) {
                continue;
            }
            foreach ($items as [$product, $quantity]) {
                $this->ensure('order_items', ['order_id' => $order['record']['id'], 'product_id' => $product['id']], [
                    'product_name' => $product['name'], 'product_sku' => $product['sku'],
                    'unit_price' => $product['price'], 'quantity' => $quantity,
                    'line_total' => $this->money($this->cents($product['price']) * $quantity),
                ]);
            }
        }
    }

    /** Internal natural keys avoid assumptions about IDs or overwriting user data. */
    private function ensure(string $table, array $key, array $data): array
    {
        $where = implode(' AND ', array_map(fn (string $column): string => "`{$column}` = :{$column}", array_keys($key)));
        $find = $this->db->prepare("SELECT * FROM `{$table}` WHERE {$where} LIMIT 1");
        $find->execute($key);
        $row = $find->fetch(PDO::FETCH_ASSOC);
        if ($row !== false) {
            return ['record' => $row, 'created' => false];
        }

        $values = $key + $data;
        $columns = '`' . implode('`, `', array_keys($values)) . '`';
        $parameters = ':' . implode(', :', array_keys($values));
        $insert = $this->db->prepare("INSERT INTO `{$table}` ({$columns}) VALUES ({$parameters})");
        $insert->execute($values);

        return ['record' => ['id' => (int) $this->db->lastInsertId()] + $values, 'created' => true];
    }

    private function cents(string|int|float $amount): int
    {
        return (int) round((float) $amount * 100);
    }

    private function money(int $cents): string
    {
        return number_format($cents / 100, 2, '.', '');
    }
}
