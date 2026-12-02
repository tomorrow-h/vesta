/**
 * Dữ liệu mẫu Home / News / Comment / Contact / Review cho VITE_API_MODE=mock.
 * Sinh từ Server-BE/app/Config/SampleContent.php để FE và BE dùng cùng nội dung.
 * Thời gian lưu dạng "cách đây" (daysAgo / hoursAgo) và được quy đổi khi khởi tạo.
 */
export const mockPages = {
  "home_banner": {
    "pageKey": "home_banner",
    "title": "Nội thất gỗ cho tổ ấm của bạn",
    "content": "VESTA thiết kế sofa, bàn ăn, giường ngủ và tủ kệ từ gỗ tự nhiên — bền đẹp, dễ phối và vừa vặn với căn hộ Việt.",
    "imagePath": "https://res.cloudinary.com/nc1guwhl/image/upload/v1793875969/products/thumbnails/php7B74_ubxrlz.jpg",
    "metaTitle": null,
    "metaDescription": null,
    "status": "published"
  },
  "home_intro": {
    "pageKey": "home_intro",
    "title": "Giới thiệu ngắn",
    "content": "Hơn 10 năm đồng hành cùng các gia đình Việt, VESTA tin rằng một món nội thất tốt phải đẹp, bền và dễ sống cùng. Mỗi sản phẩm được chọn gỗ kỹ, hoàn thiện thủ công và bảo hành đến 5 năm.\n\nĐội ngũ tư vấn của chúng tôi hỗ trợ đo đạc, phối màu và lắp đặt tận nơi tại TP.HCM, Hà Nội và Đà Nẵng.",
    "imagePath": null,
    "metaTitle": null,
    "metaDescription": null,
    "status": "published"
  },
  "home_cta": {
    "pageKey": "home_cta",
    "title": "Cần tư vấn không gian?",
    "content": "Để lại lời nhắn, kiến trúc sư VESTA sẽ gọi lại trong vòng 24 giờ.",
    "imagePath": null,
    "metaTitle": null,
    "metaDescription": null,
    "status": "published"
  },
  "contact_info": {
    "pageKey": "contact_info",
    "title": "Thông tin liên hệ",
    "content": "{\"address\":\"268 Lý Thường Kiệt, Phường 14, Quận 10, TP.HCM\",\"phone\":\"0283 864 7256\",\"email\":\"hello@vesta.example.com\",\"hours\":\"Thứ 2 – Chủ nhật, 8:00 – 21:00\",\"map\":\"\"}",
    "imagePath": null,
    "metaTitle": null,
    "metaDescription": null,
    "status": "published"
  }
}

export const mockNewsCategories = [
  {
    "id": 1,
    "slug": "cam-hung-thiet-ke",
    "name": "Cảm hứng thiết kế",
    "description": "Ý tưởng bày trí cho từng không gian.",
    "sortOrder": 0,
    "status": "active"
  },
  {
    "id": 2,
    "slug": "meo-bao-quan",
    "name": "Mẹo bảo quản",
    "description": "Cách giữ đồ gỗ, vải, da luôn như mới.",
    "sortOrder": 1,
    "status": "active"
  },
  {
    "id": 3,
    "slug": "tin-vesta",
    "name": "Tin VESTA",
    "description": "Khuyến mãi, sự kiện và bộ sưu tập mới.",
    "sortOrder": 2,
    "status": "active"
  }
]

export const mockNews = [
  {
    "id": 1,
    "title": "5 cách chọn sofa cho phòng khách nhỏ",
    "slug": "5-cach-chon-sofa-cho-phong-khach-nho",
    "categoryId": 1,
    "summary": "Kích thước, màu sắc và kiểu chân ghế quyết định cảm giác rộng hay chật của phòng khách.",
    "content": "Với phòng khách dưới 20 m², sofa văng 2–3 chỗ hoặc sofa góc chữ L ngắn là lựa chọn an toàn. Hãy chừa ít nhất 60 cm lối đi quanh bàn trà.\n\nMàu sáng như be, kem hoặc xám nhạt giúp không gian thoáng hơn. Nếu thích màu đậm, chỉ nên dùng cho gối tựa hoặc thảm.\n\nChân ghế cao, thanh mảnh để lộ sàn nhà tạo cảm giác nhẹ nhàng. Tránh tay vịn quá dày vì chúng chiếm thêm 20–30 cm mỗi bên.\n\nCuối cùng, đo cửa ra vào và thang máy trước khi đặt hàng — đây là lỗi phổ biến nhất khi mua sofa.",
    "thumbnailImage": "https://res.cloudinary.com/nc1guwhl/image/upload/v1793876121/products/thumbnails/phpD12E_p64mc4.jpg",
    "metaTitle": "5 cách chọn sofa cho phòng khách nhỏ | VESTA",
    "metaDescription": "Kích thước, màu sắc và kiểu chân ghế quyết định cảm giác rộng hay chật của phòng khách.",
    "status": "published",
    "daysAgo": 2
  },
  {
    "id": 2,
    "title": "Phong cách Japandi là gì và vì sao được yêu thích?",
    "slug": "phong-cach-japandi-la-gi",
    "categoryId": 1,
    "summary": "Sự giao thoa giữa tối giản Nhật Bản và ấm áp Bắc Âu, Japandi đang là xu hướng nội thất nổi bật.",
    "content": "Japandi kết hợp tinh thần wabi-sabi của Nhật với sự tiện dụng của Scandinavia: ít đồ, đường nét gọn và vật liệu tự nhiên.\n\nBảng màu chủ đạo gồm trắng ngà, be, nâu gỗ và điểm xuyết đen than. Gỗ sồi, tre, mây và vải linen là những chất liệu không thể thiếu.\n\nĐể bắt đầu, hãy thay một món đồ lớn như kệ tivi hoặc bàn trà bằng mẫu gỗ sáng màu, sau đó giảm bớt phụ kiện trang trí.",
    "thumbnailImage": "https://res.cloudinary.com/nc1guwhl/image/upload/v1793878733/products/thumbnails/phpAC27_jcbzlt.jpg",
    "metaTitle": "Phong cách Japandi là gì và vì sao được yêu thích? | VESTA",
    "metaDescription": "Sự giao thoa giữa tối giản Nhật Bản và ấm áp Bắc Âu, Japandi đang là xu hướng nội thất nổi bật.",
    "status": "published",
    "daysAgo": 5
  },
  {
    "id": 3,
    "title": "Bảo quản đồ gỗ trong mùa nồm ẩm",
    "slug": "bao-quan-do-go-mua-nom",
    "categoryId": 2,
    "summary": "Độ ẩm cao khiến gỗ phồng, mốc và bong sơn. Vài thói quen nhỏ giúp đồ gỗ bền hơn nhiều năm.",
    "content": "Giữ độ ẩm trong nhà ở mức 50–60% bằng máy hút ẩm hoặc điều hòa chế độ Dry.\n\nLau bề mặt bằng khăn khô, mềm; tránh dùng khăn ướt hoặc hóa chất tẩy rửa mạnh.\n\nĐặt đồ gỗ cách tường 5–10 cm để không khí lưu thông, và không kê sát cửa sổ hướng tây.\n\nMỗi 6 tháng, đánh một lớp sáp ong hoặc dầu lau gỗ chuyên dụng để bảo vệ bề mặt.",
    "thumbnailImage": "https://res.cloudinary.com/nc1guwhl/image/upload/v1793878653/products/thumbnails/php7710_v2416d.webp",
    "metaTitle": "Bảo quản đồ gỗ trong mùa nồm ẩm | VESTA",
    "metaDescription": "Độ ẩm cao khiến gỗ phồng, mốc và bong sơn. Vài thói quen nhỏ giúp đồ gỗ bền hơn nhiều năm.",
    "status": "published",
    "daysAgo": 9
  },
  {
    "id": 4,
    "title": "Vệ sinh sofa vải tại nhà đúng cách",
    "slug": "ve-sinh-sofa-vai-tai-nha",
    "categoryId": 2,
    "summary": "Hút bụi định kỳ, xử lý vết bẩn ngay và giặt áo ghế theo hướng dẫn giúp sofa luôn sạch.",
    "content": "Hút bụi sofa ít nhất mỗi tuần một lần, chú ý các khe giữa đệm ngồi và tựa lưng.\n\nVới vết cà phê hoặc nước ngọt, thấm khô ngay bằng khăn giấy rồi dùng dung dịch xà phòng loãng, lau từ ngoài vào trong.\n\nNếu áo ghế tháo rời được, hãy giặt ở chế độ nhẹ, nước lạnh và phơi nơi thoáng mát.",
    "thumbnailImage": "https://res.cloudinary.com/nc1guwhl/image/upload/v1793876044/products/thumbnails/php9978_lxnt6n.webp",
    "metaTitle": "Vệ sinh sofa vải tại nhà đúng cách | VESTA",
    "metaDescription": "Hút bụi định kỳ, xử lý vết bẩn ngay và giặt áo ghế theo hướng dẫn giúp sofa luôn sạch.",
    "status": "published",
    "daysAgo": 14
  },
  {
    "id": 5,
    "title": "Ra mắt bộ sưu tập Nordic Oak 2026",
    "slug": "bo-suu-tap-nordic-oak-2026",
    "categoryId": 3,
    "summary": "Bộ sưu tập gỗ sồi sáng màu gồm kệ tivi, bàn trà và tủ trang trí, ưu đãi 15% tuần đầu.",
    "content": "Nordic Oak 2026 gồm 12 sản phẩm làm từ gỗ sồi Mỹ sấy đạt chuẩn, hoàn thiện sơn gốc nước an toàn.\n\nTừ nay đến hết tháng, khách hàng đặt trước được giảm 15% và miễn phí lắp đặt trong nội thành.\n\nTrưng bày tại showroom Quận 10 và đặt hàng trực tuyến trên website VESTA.",
    "thumbnailImage": "https://res.cloudinary.com/nc1guwhl/image/upload/v1793878653/products/thumbnails/php7710_v2416d.webp",
    "metaTitle": "Ra mắt bộ sưu tập Nordic Oak 2026 | VESTA",
    "metaDescription": "Bộ sưu tập gỗ sồi sáng màu gồm kệ tivi, bàn trà và tủ trang trí, ưu đãi 15% tuần đầu.",
    "status": "published",
    "daysAgo": 1
  },
  {
    "id": 6,
    "title": "Bố trí bàn ăn cho căn hộ chung cư",
    "slug": "bo-tri-ban-an-can-ho",
    "categoryId": 1,
    "summary": "Bàn tròn, bàn mở rộng hay bàn dựa tường — chọn sao cho hợp diện tích và thói quen gia đình.",
    "content": "Gia đình 2–4 người nên chọn bàn tròn đường kính 90–110 cm, dễ di chuyển và không có góc cạnh.\n\nNếu thường tiếp khách, bàn mở rộng là giải pháp linh hoạt: thu gọn hằng ngày, kéo dài khi cần.\n\nĐèn thả trần đặt cách mặt bàn 70–80 cm tạo điểm nhấn và ánh sáng ấm cho bữa ăn.",
    "thumbnailImage": "https://res.cloudinary.com/nc1guwhl/image/upload/v1793878500/products/thumbnails/php209A_uqjkcl.webp",
    "metaTitle": "Bố trí bàn ăn cho căn hộ chung cư | VESTA",
    "metaDescription": "Bàn tròn, bàn mở rộng hay bàn dựa tường — chọn sao cho hợp diện tích và thói quen gia đình.",
    "status": "published",
    "daysAgo": 20
  },
  {
    "id": 7,
    "title": "Chương trình tri ân khách hàng cuối năm",
    "slug": "chuong-trinh-tri-an-khach-hang",
    "categoryId": 3,
    "summary": "Bản nháp — nội dung chương trình đang được hoàn thiện.",
    "content": "Chi tiết chương trình sẽ được cập nhật sau khi phòng marketing duyệt.",
    "thumbnailImage": "https://res.cloudinary.com/nc1guwhl/image/upload/v1793878641/products/thumbnails/php4495_l5mgn6.jpg",
    "metaTitle": "Chương trình tri ân khách hàng cuối năm | VESTA",
    "metaDescription": "Bản nháp — nội dung chương trình đang được hoàn thiện.",
    "status": "draft",
    "daysAgo": 0
  },
  {
    "id": 8,
    "title": "Xu hướng màu sắc nội thất 2025",
    "slug": "xu-huong-mau-sac-2025",
    "categoryId": 1,
    "summary": "Bài viết cũ đã được lưu trữ.",
    "content": "Gam màu đất, xanh rêu và kem sữa là ba màu nổi bật của năm 2025.",
    "thumbnailImage": "https://res.cloudinary.com/nc1guwhl/image/upload/v1793878405/products/thumbnails/phpAA74_eok9mi.jpg",
    "metaTitle": "Xu hướng màu sắc nội thất 2025 | VESTA",
    "metaDescription": "Bài viết cũ đã được lưu trữ.",
    "status": "archived",
    "daysAgo": 300
  }
]

export const mockReviewers = [
  {
    "id": 10,
    "fullName": "Nguyễn Minh Anh",
    "email": "demo.reviewer.1@vesta.example.invalid"
  },
  {
    "id": 11,
    "fullName": "Trần Quốc Bảo",
    "email": "demo.reviewer.2@vesta.example.invalid"
  },
  {
    "id": 12,
    "fullName": "Lê Thu Hà",
    "email": "demo.reviewer.3@vesta.example.invalid"
  },
  {
    "id": 13,
    "fullName": "Phạm Gia Huy",
    "email": "demo.reviewer.4@vesta.example.invalid"
  },
  {
    "id": 14,
    "fullName": "Võ Ngọc Lan",
    "email": "demo.reviewer.5@vesta.example.invalid"
  }
]

export const mockComments = [
  {
    "id": 1,
    "postId": 1,
    "userId": 10,
    "content": "Bài viết rất hữu ích, nhà mình 18 m² đã chọn sofa văng 3 chỗ màu be, nhìn rộng hẳn.",
    "status": "approved",
    "hoursAgo": 30
  },
  {
    "id": 2,
    "postId": 1,
    "userId": 11,
    "content": "Mẹo đo cửa thang máy quá chuẩn, lần trước mình phải trả hàng vì không lọt.",
    "status": "approved",
    "hoursAgo": 26
  },
  {
    "id": 3,
    "postId": 1,
    "userId": 12,
    "content": "Cho mình hỏi sofa góc L ngắn nhất VESTA có kích thước bao nhiêu?",
    "status": "pending",
    "hoursAgo": 3
  },
  {
    "id": 4,
    "postId": 2,
    "userId": 13,
    "content": "Mình rất thích Japandi, mong VESTA có thêm bài phối đồ phòng ngủ.",
    "status": "approved",
    "hoursAgo": 80
  },
  {
    "id": 5,
    "postId": 2,
    "userId": 14,
    "content": "Link mua hàng giá rẻ tại đây!!!",
    "status": "rejected",
    "hoursAgo": 60
  },
  {
    "id": 6,
    "postId": 3,
    "userId": 10,
    "content": "Mùa nồm Hà Nội đúng là ác mộng, cảm ơn các mẹo nhỏ này.",
    "status": "approved",
    "hoursAgo": 150
  },
  {
    "id": 7,
    "postId": 3,
    "userId": 12,
    "content": "Sáp ong mua ở đâu vậy shop?",
    "status": "pending",
    "hoursAgo": 5
  },
  {
    "id": 8,
    "postId": 4,
    "userId": 11,
    "content": "Đã thử cách xử lý vết cà phê, sạch được khoảng 80%.",
    "status": "approved",
    "hoursAgo": 200
  },
  {
    "id": 9,
    "postId": 5,
    "userId": 13,
    "content": "Kệ tivi Nordic Oak đẹp quá, cuối tuần mình qua showroom xem.",
    "status": "approved",
    "hoursAgo": 10
  },
  {
    "id": 10,
    "postId": 5,
    "userId": 14,
    "content": "Ưu đãi 15% có áp dụng mua online không ạ?",
    "status": "pending",
    "hoursAgo": 2
  },
  {
    "id": 11,
    "postId": 6,
    "userId": 10,
    "content": "Nội dung trùng với bài trước.",
    "status": "hidden",
    "hoursAgo": 400
  }
]

export const mockReviewTemplates = [
  {
    "reviewer": 0,
    "rating": 5,
    "content": "Sofa êm, màu be ngoài đời đẹp hơn ảnh. Giao hàng và lắp đặt rất nhanh.",
    "status": "approved",
    "hoursAgo": 48
  },
  {
    "reviewer": 1,
    "rating": 4,
    "content": "Chất lượng tốt, đường may chắc chắn. Trừ 1 sao vì giao trễ 1 ngày.",
    "status": "approved",
    "hoursAgo": 72
  },
  {
    "reviewer": 2,
    "rating": 5,
    "content": "Gỗ thơm, hoàn thiện kỹ, nhân viên tư vấn nhiệt tình.",
    "status": "approved",
    "hoursAgo": 100
  },
  {
    "reviewer": 3,
    "rating": 3,
    "content": "Sản phẩm ổn nhưng màu hơi đậm hơn so với hình.",
    "status": "approved",
    "hoursAgo": 130
  },
  {
    "reviewer": 4,
    "rating": 5,
    "content": "Rất hài lòng, sẽ ủng hộ thêm bàn trà cùng bộ.",
    "status": "pending",
    "hoursAgo": 4
  },
  {
    "reviewer": 0,
    "rating": 2,
    "content": "Mặt bàn bị trầy nhẹ khi nhận, đã báo shop đổi.",
    "status": "approved",
    "hoursAgo": 220
  },
  {
    "reviewer": 1,
    "rating": 1,
    "content": "Quảng cáo spam, mua ngay tại web khác.",
    "status": "rejected",
    "hoursAgo": 20
  },
  {
    "reviewer": 2,
    "rating": 4,
    "content": "Kích thước vừa phòng, lắp ráp dễ.",
    "status": "approved",
    "hoursAgo": 300
  },
  {
    "reviewer": 3,
    "rating": 5,
    "content": "Đẹp và chắc, đáng tiền.",
    "status": "approved",
    "hoursAgo": 330
  },
  {
    "reviewer": 4,
    "rating": 4,
    "content": "Ổn trong tầm giá.",
    "status": "hidden",
    "hoursAgo": 360
  }
]

export const mockContacts = [
  {
    "id": 1,
    "fullName": "Nguyễn Văn An",
    "email": "an.nguyen@example.com",
    "phone": "0901234567",
    "subject": "Tư vấn sofa góc chữ L",
    "message": "Phòng khách nhà tôi dài 4m, rộng 3,2m. Nhờ VESTA tư vấn mẫu sofa góc phù hợp và báo giá giúp.",
    "status": "unread",
    "adminReply": null,
    "hoursAgo": 2
  },
  {
    "id": 2,
    "fullName": "Trần Thị Bích",
    "email": "bich.tran@example.com",
    "phone": "0912345678",
    "subject": "Bảo hành bàn ăn",
    "message": "Bàn ăn mua tháng 3 bị bong lớp sơn ở mép, tôi muốn yêu cầu bảo hành.",
    "status": "replied",
    "adminReply": "Chào chị Bích, VESTA đã ghi nhận và kỹ thuật viên sẽ liên hệ chị trong hôm nay để hẹn lịch kiểm tra.",
    "hoursAgo": 26
  },
  {
    "id": 3,
    "fullName": "Lê Hoàng Long",
    "email": "long.le@example.com",
    "phone": null,
    "subject": "Hợp tác dự án căn hộ",
    "message": "Công ty chúng tôi cần nội thất trọn gói cho 40 căn hộ mẫu, mong được gặp bộ phận dự án.",
    "status": "read",
    "adminReply": null,
    "hoursAgo": 50
  },
  {
    "id": 4,
    "fullName": "Phạm Thu Trang",
    "email": "trang.pham@example.com",
    "phone": "0987654321",
    "subject": "Giờ mở cửa showroom",
    "message": "Showroom Quận 10 có mở cửa ngày lễ không ạ?",
    "status": "replied",
    "adminReply": "Chào chị Trang, showroom mở cửa tất cả các ngày lễ từ 9:00 đến 20:00.",
    "hoursAgo": 75
  },
  {
    "id": 5,
    "fullName": "Võ Minh Khang",
    "email": "khang.vo@example.com",
    "phone": "0938111222",
    "subject": "Đổi màu vải sofa",
    "message": "Tôi đặt sofa màu xám, có thể đổi sang màu kem trước khi giao không?",
    "status": "unread",
    "adminReply": null,
    "hoursAgo": 6
  },
  {
    "id": 6,
    "fullName": "Đặng Ngọc Mai",
    "email": "mai.dang@example.com",
    "phone": null,
    "subject": "Góp ý website",
    "message": "Website dễ dùng, mong có thêm bộ lọc theo kích thước sản phẩm.",
    "status": "archived",
    "adminReply": null,
    "hoursAgo": 400
  },
  {
    "id": 7,
    "fullName": "Bùi Quang Vinh",
    "email": "vinh.bui@example.com",
    "phone": "0977333444",
    "subject": "Giao hàng tỉnh",
    "message": "VESTA có giao hàng và lắp đặt tại Bình Dương không?",
    "status": "read",
    "adminReply": null,
    "hoursAgo": 120
  }
]
