
<div align="center">

# VESTA – Backend

**Furniture Store & Management System**

![PHP](https://img.shields.io/badge/PHP-777BB4?style=for-the-badge&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Composer](https://img.shields.io/badge/Composer-885630?style=for-the-badge&logo=composer&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)

CO3049 – Web Programming

Ho Chi Minh City University of Technology (HCMUT)

</div>

---

## Giới thiệu

VESTA là hệ thống website kinh doanh nội thất, hỗ trợ khách hàng tìm kiếm sản phẩm, mua sắm trực tuyến và cung cấp các chức năng quản trị doanh nghiệp.

Repository này chứa mã nguồn Backend của hệ thống, chịu trách nhiệm xử lý logic nghiệp vụ, xác thực, phân quyền, quản lý dữ liệu và cung cấp RESTful API cho ứng dụng Frontend.

Backend được xây dựng bằng PHP thuần theo kiến trúc phân tầng, sử dụng MySQL làm hệ quản trị cơ sở dữ liệu và Cloudinary để lưu trữ hình ảnh.

Dự án không sử dụng PHP Framework, CMS hoặc CMF.

**Frontend Repository:** [Website-fe](https://github.com/BTL-Lap-Trinh-Web/Website-fe)

## Tính năng

### Authentication & Authorization

- Đăng ký, đăng nhập và đăng xuất.
- Xác thực người dùng thông qua PHP Session.
- Phân quyền dựa trên vai trò.
- Quản lý thông tin tài khoản cá nhân.
- Quản lý tài khoản người dùng.
- Băm và xác minh mật khẩu.

### Product Management

- Quản lý danh mục sản phẩm.
- Quản lý thông tin sản phẩm.
- Quản lý thuộc tính sản phẩm theo danh mục.
- Quản lý giá bán và số lượng tồn kho.
- Tìm kiếm, lọc, sắp xếp và phân trang.
- Quản lý hình ảnh thông qua Cloudinary.

### Shopping Cart & Order Management

- Quản lý giỏ hàng của khách hàng.
- Thêm, cập nhật và xóa sản phẩm khỏi giỏ hàng.
- Kiểm tra số lượng sản phẩm tồn kho.
- Tạo đơn hàng.
- Quản lý chi tiết đơn hàng.
- Quản lý trạng thái đơn hàng và thanh toán.
- Truy xuất lịch sử mua hàng.
- Sử dụng Database Transaction trong quá trình tạo đơn hàng.

### News & Interaction Management

- Quản lý danh mục tin tức.
- Quản lý nội dung bài viết.
- Quản lý bình luận.
- Quản lý đánh giá sản phẩm.
- Kiểm duyệt nội dung người dùng.
- Quản lý thông tin SEO.

### Content Management

- Quản lý nội dung trang chủ.
- Quản lý nội dung trang giới thiệu.
- Quản lý câu hỏi thường gặp (FAQ).
- Tiếp nhận và quản lý thông tin liên hệ.
- Phản hồi yêu cầu của khách hàng.

## Công nghệ sử dụng

| Technology | Description |
|---|---|
| PHP | Server-side Programming |
| MySQL | Relational Database Management System |
| PDO | Database Access Layer |
| Composer | Dependency Management |
| PHP Session | Session-based Authentication |
| RESTful API | Client–Server Communication |
| OpenAPI | API Specification |
| Swagger UI | API Documentation & Testing |
| Cloudinary | Cloud Image Storage |
| Git & GitHub | Version Control |

## Kiến trúc hệ thống

Backend sử dụng kiến trúc phân tầng nhằm phân chia trách nhiệm giữa các thành phần xử lý, hạn chế sự phụ thuộc và nâng cao khả năng bảo trì.

```mermaid
flowchart TD
    FE["Frontend - React"]
    Router["Routing Layer"]
    Controller["Controller Layer"]
    Service["Service Layer"]
    Repository["Repository Layer"]
    Database[("MySQL Database")]
    Cloudinary["Cloudinary"]

    FE <-->|HTTP / JSON| Router
    Router <--> Controller
    Controller <--> Service
    Service <--> Repository
    Repository <--> Database
    Service <--> Cloudinary
```

### Các thành phần chính

| Layer | Responsibility |
|---|---|
| Routing | Định tuyến HTTP Request đến Controller tương ứng |
| Controller | Tiếp nhận yêu cầu và trả về HTTP Response |
| Service | Xử lý logic nghiệp vụ |
| Repository | Truy vấn và thao tác với cơ sở dữ liệu |
| Entity | Biểu diễn các thực thể nghiệp vụ |
| Config | Quản lý cấu hình hệ thống |
| Enum | Định nghĩa các tập giá trị và trạng thái |

Quy trình xử lý yêu cầu:

```text
HTTP Request
    ↓
Router
    ↓
Controller
    ↓
Service
    ↓
Repository
    ↓
MySQL Database
    ↓
JSON Response
```

## Database Design

Hệ thống sử dụng cơ sở dữ liệu MySQL với 18 bảng, được phân chia thành các nhóm nghiệp vụ sau:

| Module | Tables |
|---|---|
| User Management | `roles`, `users` |
| Product Management | `categories`, `products`, `product_images`, `category_attributes`, `product_attribute_values` |
| Shopping Cart | `carts`, `cart_items` |
| Order Management | `orders`, `order_items` |
| News Management | `news_categories`, `news` |
| User Interaction | `comments`, `product_reviews` |
| Content Management | `page_contents`, `faqs`, `contact_messages` |

Cơ sở dữ liệu sử dụng khóa chính, khóa ngoại và các ràng buộc nhằm đảm bảo tính toàn vẹn và nhất quán của dữ liệu.

## Hướng dẫn cài đặt

### 1. Yêu cầu môi trường

| Requirement | Version |
|---|---|
| PHP | >= 8.4.1 |
| MySQL | >= 8.0 |
| Composer | Installed |
| Git | Installed |

Đảm bảo PHP đã bật các extension cần thiết, đặc biệt là PDO và PDO MySQL.

Kiểm tra môi trường:

```bash
php -v
php -m
mysql --version
composer --version
git --version
```

### 2. Clone repository

Sử dụng HTTPS:

```bash
git clone https://github.com/BTL-Lap-Trinh-Web/Server-BE.git be
cd be
```

Hoặc sử dụng SSH:

```bash
git clone git@github.com:BTL-Lap-Trinh-Web/Server-BE.git be
cd be
```

### 3. Cài đặt dependencies

```bash
composer install
```

### 4. Cấu hình môi trường

Tạo tập tin `.env` dựa trên `.env.example`.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux / macOS / Git Bash:

```bash
cp .env.example .env
```

Cấu hình thông tin kết nối MySQL:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=company_website
DB_USERNAME=root
DB_PASSWORD=
DB_CHARSET=utf8mb4
```

Thay đổi các thông số trên phù hợp với môi trường MySQL đang sử dụng.

Đồng thời, cấu hình thông tin tài khoản quản trị viên và Cloudinary theo các biến môi trường được cung cấp trong `.env.example`.

> [!WARNING]
> Không commit tập tin `.env`, mật khẩu cơ sở dữ liệu hoặc thông tin xác thực Cloudinary lên GitHub.

### 5. Khởi tạo cơ sở dữ liệu

Đảm bảo MySQL Server đã được khởi động.

Tại thư mục Backend, thực hiện:

```bash
composer db:setup
```

Câu lệnh tự động thực hiện quá trình khởi tạo cơ sở dữ liệu theo cấu hình trong tập tin `.env`.

Không cần import tập tin `schema.sql` thủ công thông qua MySQL Workbench hoặc phpMyAdmin.

### 6. Khởi động Backend

```bash
composer dev
```

Backend hoạt động tại:

http://127.0.0.1:8000

Giữ Terminal hoạt động trong suốt quá trình sử dụng ứng dụng.

## Available Scripts

| Command | Description |
|---|---|
| `composer install` | Install project dependencies |
| `composer db:setup` | Initialize database |
| `composer dev` | Start development server |

## API Documentation

Hệ thống cung cấp tài liệu API thông qua OpenAPI và Swagger UI.

Sau khi khởi động Backend, truy cập:

**Swagger UI:** http://127.0.0.1:8000/swagger

Swagger UI hỗ trợ:

- Xem danh sách API endpoints.
- Xem các HTTP Methods.
- Xem cấu trúc Request và Response.
- Kiểm tra tham số đầu vào.
- Gửi HTTP Request trực tiếp.
- Hỗ trợ kiểm thử và tích hợp API.

### HTTP Methods

| Method | Description |
|---|---|
| GET | Retrieve resources |
| POST | Create resources or process requests |
| PUT | Replace or update resources |
| PATCH | Partially update resources |
| DELETE | Delete resources |

### HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Internal Server Error |

## Default Administrator

Hệ thống tự động khởi tạo tài khoản quản trị viên trong lần khởi chạy đầu tiên nếu chưa có tài khoản quản trị viên.

| Field | Value |
|---|---|
| Email | `admin@company.local` |
| Password | Giá trị `ADMIN_PASSWORD` trong `.env` |
| Role | Admin |

Tài khoản khách hàng có thể được tạo thông qua chức năng đăng ký trên Frontend.

## Security

Hệ thống áp dụng các cơ chế bảo mật cơ bản:

- Session-based Authentication.
- Role-based Access Control.
- Password Hashing.
- PDO Prepared Statements.
- Server-side Input Validation.
- Resource Ownership Validation.
- CORS Configuration.
- File Upload Validation.
- Environment-based Configuration.
- Database Transactions.

Việc xác thực, kiểm tra quyền truy cập và kiểm tra dữ liệu nghiệp vụ được thực hiện tại Backend, không phụ thuộc hoàn toàn vào Frontend.

## Troubleshooting

### Database Connection Error

Nếu Backend không thể kết nối MySQL:

- Kiểm tra MySQL Server đã được khởi động.
- Kiểm tra `DB_HOST` và `DB_PORT`.
- Kiểm tra `DB_USERNAME` và `DB_PASSWORD`.
- Kiểm tra extension `pdo_mysql` đã được bật.

### Database Initialization Error

Kiểm tra tài khoản MySQL có đủ quyền tạo cơ sở dữ liệu và bảng.

Sau khi điều chỉnh cấu hình, kiểm tra lại trước khi thực hiện:

```bash
composer db:setup
```

### CORS Error

Kiểm tra cấu hình CORS tại Backend và địa chỉ Frontend đang sử dụng.

Đảm bảo các thông số kết nối giữa Frontend và Backend được cấu hình nhất quán.

### Cloudinary Upload Error

Kiểm tra thông tin xác thực Cloudinary trong `.env`, kết nối Internet và định dạng hình ảnh tải lên.

## Related Repositories

| Repository | Description |
|---|---|
| [Server-BE](https://github.com/BTL-Lap-Trinh-Web/Server-BE) | Backend RESTful API |
| [Website-fe](https://github.com/BTL-Lap-Trinh-Web/Website-fe) | Frontend Application |

---

<div align="center">

**VESTA – Furniture Store & Management System**

Developed for CO3049 – Web Programming

HCMUT © 2026

</div>
