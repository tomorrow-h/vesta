
<div align="center">

# VESTA – Frontend

**Furniture Store & Management System**

![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

CO3049 – Web Programming

Ho Chi Minh City University of Technology (HCMUT)

</div>

---

## Giới thiệu

VESTA là website kinh doanh nội thất, cung cấp các chức năng giới thiệu doanh nghiệp, trưng bày sản phẩm, mua sắm trực tuyến và quản trị hệ thống.

Repository này chứa mã nguồn Frontend của dự án, được xây dựng bằng React và TypeScript, sử dụng Tailwind CSS để thiết kế giao diện và TailAdmin cho khu vực quản trị.

Frontend giao tiếp với Backend thông qua RESTful API sử dụng định dạng JSON.

**Backend Repository:** [Server-BE](https://github.com/BTL-Lap-Trinh-Web/Server-BE)

## Tính năng

### Customer Website

- Trang chủ và giới thiệu doanh nghiệp.
- Danh sách và chi tiết sản phẩm.
- Tìm kiếm, lọc và phân trang sản phẩm.
- Đăng ký, đăng nhập và đăng xuất.
- Quản lý thông tin tài khoản cá nhân.
- Quản lý giỏ hàng.
- Đặt hàng và theo dõi đơn hàng.
- Đánh giá sản phẩm.
- Xem và bình luận tin tức.
- Gửi thông tin liên hệ.
- Tra cứu câu hỏi thường gặp (FAQ).
- Responsive Design.

### Admin Dashboard

- Giao diện quản trị sử dụng TailAdmin.
- Quản lý tài khoản người dùng.
- Quản lý danh mục sản phẩm.
- Quản lý sản phẩm và thuộc tính sản phẩm.
- Quản lý hình ảnh sản phẩm.
- Quản lý đơn hàng.
- Quản lý danh mục tin tức và bài viết.
- Quản lý bình luận và đánh giá.
- Quản lý nội dung trang chủ và giới thiệu.
- Quản lý liên hệ và FAQ.
- Quản lý thông tin SEO.

## Công nghệ sử dụng

| Technology | Description |
|---|---|
| React | Component-based User Interface |
| TypeScript | Static Type Checking |
| Tailwind CSS | Utility-first CSS Framework |
| TailAdmin | Admin Dashboard Template |
| React Router | Client-side Routing |
| React Context | State Management |
| Vite | Development Server & Build Tool |
| npm | Package Management |
| Git & GitHub | Version Control |

## Kiến trúc

Frontend được xây dựng theo mô hình Single Page Application (SPA), tổ chức giao diện thành các component có khả năng tái sử dụng.

```mermaid
flowchart LR
    User["Guest / Customer / Admin"]
    UI["React UI"]
    State["Context / Hooks"]
    API["API Services"]
    BE["PHP Backend"]
    DB[("MySQL")]

    User <--> UI
    UI <--> State
    State <--> API
    API <-->|HTTP / JSON| BE
    BE <--> DB
```

Các chức năng giao diện và xử lý nghiệp vụ phía máy chủ được tách biệt, giúp thuận tiện cho quá trình phát triển, kiểm thử và bảo trì.

## Hướng dẫn cài đặt

### 1. Yêu cầu môi trường

- Node.js
- npm
- Git
- Backend VESTA đang hoạt động nếu sử dụng Real API Mode.

Kiểm tra môi trường:

```bash
node -v
npm -v
git --version
```

### 2. Clone repository

Sử dụng HTTPS:

```bash
git clone https://github.com/BTL-Lap-Trinh-Web/Website-fe.git fe
cd fe
```

Hoặc sử dụng SSH:

```bash
git clone git@github.com:BTL-Lap-Trinh-Web/Website-fe.git fe
cd fe
```

### 3. Cài đặt dependencies

```bash
npm install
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

Cấu hình các biến môi trường:

```env
VITE_API_MODE=real
VITE_API_BASE_URL=/api
```

Ứng dụng hỗ trợ hai chế độ API:

| Mode | Description |
|---|---|
| `real` | Sử dụng API từ PHP Backend |
| `mock` | Sử dụng dữ liệu mô phỏng để phát triển giao diện |

Khi sử dụng chế độ `real`, cần đảm bảo Backend đang hoạt động và cấu hình kết nối API phù hợp.

### 5. Khởi động ứng dụng

```bash
npm run dev
```

Truy cập địa chỉ được hiển thị trong Terminal.

### 6. Build ứng dụng

```bash
npm run build
```

Mã nguồn sau khi build được lưu trong thư mục `dist/`.

Để xem thử bản build:

```bash
npm run preview
```

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

## Kết nối Backend

Frontend sử dụng HTTP API để thực hiện các chức năng xác thực, quản lý sản phẩm, giỏ hàng, đơn hàng và quản trị nội dung.

Backend mặc định hoạt động tại:

```text
http://127.0.0.1:8000
```

Hướng dẫn cài đặt Backend được cung cấp tại:

[BTL-Lap-Trinh-Web/Server-BE](https://github.com/BTL-Lap-Trinh-Web/Server-BE)

## Related Repositories

| Repository | Description |
|---|---|
| [Website-fe](https://github.com/BTL-Lap-Trinh-Web/Website-fe) | Frontend Application |
| [Server-BE](https://github.com/BTL-Lap-Trinh-Web/Server-BE) | Backend RESTful API |

---

<div align="center">

**VESTA – Furniture Store & Management System**

Developed for CO3049 – Web Programming

HCMUT © 2026

</div>
