<?php

declare(strict_types=1);

namespace App\Config;

/**
 * Dữ liệu mẫu cho Home, Contact, News, Comment và Product Review.
 * Dùng bởi GenData (GENERATE_SAMPLE_DATA=true) — chỉ phục vụ phát triển / demo.
 * Ảnh dùng lại ảnh sản phẩm đã upload lên Cloudinary của nhóm.
 */
final class SampleContent
{
    private const IMG = 'https://res.cloudinary.com/nc1guwhl/image/upload/';

    public const IMAGES = [
        self::IMG . 'v1793875969/products/thumbnails/php7B74_ubxrlz.jpg',
        self::IMG . 'v1793876121/products/thumbnails/phpD12E_p64mc4.jpg',
        self::IMG . 'v1793878405/products/thumbnails/phpAA74_eok9mi.jpg',
        self::IMG . 'v1793878653/products/thumbnails/php7710_v2416d.webp',
        self::IMG . 'v1793878641/products/thumbnails/php4495_l5mgn6.jpg',
        self::IMG . 'v1793878500/products/thumbnails/php209A_uqjkcl.webp',
        self::IMG . 'v1793876044/products/thumbnails/php9978_lxnt6n.webp',
        self::IMG . 'v1793878733/products/thumbnails/phpAC27_jcbzlt.jpg',
    ];

    /** page_key => [title, content, image_path] */
    public static function pages(): array
    {
        return [
            'home_banner' => [
                'Nội thất gỗ cho tổ ấm của bạn',
                'VESTA thiết kế sofa, bàn ăn, giường ngủ và tủ kệ từ gỗ tự nhiên — bền đẹp, dễ phối và vừa vặn với căn hộ Việt.',
                self::IMAGES[0],
            ],
            'home_intro' => [
                'Giới thiệu ngắn',
                "Hơn 10 năm đồng hành cùng các gia đình Việt, VESTA tin rằng một món nội thất tốt phải đẹp, bền và dễ sống cùng. Mỗi sản phẩm được chọn gỗ kỹ, hoàn thiện thủ công và bảo hành đến 5 năm.\n\nĐội ngũ tư vấn của chúng tôi hỗ trợ đo đạc, phối màu và lắp đặt tận nơi tại TP.HCM, Hà Nội và Đà Nẵng.",
                null,
            ],
            'home_cta' => [
                'Cần tư vấn không gian?',
                'Để lại lời nhắn, kiến trúc sư VESTA sẽ gọi lại trong vòng 24 giờ.',
                null,
            ],
            'contact_info' => [
                'Thông tin liên hệ',
                json_encode([
                    'address' => '268 Lý Thường Kiệt, Phường 14, Quận 10, TP.HCM',
                    'phone' => '0283 864 7256',
                    'email' => 'hello@vesta.example.com',
                    'hours' => 'Thứ 2 – Chủ nhật, 8:00 – 21:00',
                    'map' => '',
                ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                null,
            ],
        ];
    }

    /** [slug, name, description] */
    public const NEWS_CATEGORIES = [
        ['cam-hung-thiet-ke', 'Cảm hứng thiết kế', 'Ý tưởng bày trí cho từng không gian.'],
        ['meo-bao-quan', 'Mẹo bảo quản', 'Cách giữ đồ gỗ, vải, da luôn như mới.'],
        ['tin-vesta', 'Tin VESTA', 'Khuyến mãi, sự kiện và bộ sưu tập mới.'],
    ];

    /**
     * [slug, categorySlug, title, summary, content, imageIndex, status, daysAgo]
     */
    public static function news(): array
    {
        return [
            ['5-cach-chon-sofa-cho-phong-khach-nho', 'cam-hung-thiet-ke', '5 cách chọn sofa cho phòng khách nhỏ',
                'Kích thước, màu sắc và kiểu chân ghế quyết định cảm giác rộng hay chật của phòng khách.',
                "Với phòng khách dưới 20 m², sofa văng 2–3 chỗ hoặc sofa góc chữ L ngắn là lựa chọn an toàn. Hãy chừa ít nhất 60 cm lối đi quanh bàn trà.\n\nMàu sáng như be, kem hoặc xám nhạt giúp không gian thoáng hơn. Nếu thích màu đậm, chỉ nên dùng cho gối tựa hoặc thảm.\n\nChân ghế cao, thanh mảnh để lộ sàn nhà tạo cảm giác nhẹ nhàng. Tránh tay vịn quá dày vì chúng chiếm thêm 20–30 cm mỗi bên.\n\nCuối cùng, đo cửa ra vào và thang máy trước khi đặt hàng — đây là lỗi phổ biến nhất khi mua sofa.",
                1, 'published', 2],
            ['phong-cach-japandi-la-gi', 'cam-hung-thiet-ke', 'Phong cách Japandi là gì và vì sao được yêu thích?',
                'Sự giao thoa giữa tối giản Nhật Bản và ấm áp Bắc Âu, Japandi đang là xu hướng nội thất nổi bật.',
                "Japandi kết hợp tinh thần wabi-sabi của Nhật với sự tiện dụng của Scandinavia: ít đồ, đường nét gọn và vật liệu tự nhiên.\n\nBảng màu chủ đạo gồm trắng ngà, be, nâu gỗ và điểm xuyết đen than. Gỗ sồi, tre, mây và vải linen là những chất liệu không thể thiếu.\n\nĐể bắt đầu, hãy thay một món đồ lớn như kệ tivi hoặc bàn trà bằng mẫu gỗ sáng màu, sau đó giảm bớt phụ kiện trang trí.",
                7, 'published', 5],
            ['bao-quan-do-go-mua-nom', 'meo-bao-quan', 'Bảo quản đồ gỗ trong mùa nồm ẩm',
                'Độ ẩm cao khiến gỗ phồng, mốc và bong sơn. Vài thói quen nhỏ giúp đồ gỗ bền hơn nhiều năm.',
                "Giữ độ ẩm trong nhà ở mức 50–60% bằng máy hút ẩm hoặc điều hòa chế độ Dry.\n\nLau bề mặt bằng khăn khô, mềm; tránh dùng khăn ướt hoặc hóa chất tẩy rửa mạnh.\n\nĐặt đồ gỗ cách tường 5–10 cm để không khí lưu thông, và không kê sát cửa sổ hướng tây.\n\nMỗi 6 tháng, đánh một lớp sáp ong hoặc dầu lau gỗ chuyên dụng để bảo vệ bề mặt.",
                3, 'published', 9],
            ['ve-sinh-sofa-vai-tai-nha', 'meo-bao-quan', 'Vệ sinh sofa vải tại nhà đúng cách',
                'Hút bụi định kỳ, xử lý vết bẩn ngay và giặt áo ghế theo hướng dẫn giúp sofa luôn sạch.',
                "Hút bụi sofa ít nhất mỗi tuần một lần, chú ý các khe giữa đệm ngồi và tựa lưng.\n\nVới vết cà phê hoặc nước ngọt, thấm khô ngay bằng khăn giấy rồi dùng dung dịch xà phòng loãng, lau từ ngoài vào trong.\n\nNếu áo ghế tháo rời được, hãy giặt ở chế độ nhẹ, nước lạnh và phơi nơi thoáng mát.",
                6, 'published', 14],
            ['bo-suu-tap-nordic-oak-2026', 'tin-vesta', 'Ra mắt bộ sưu tập Nordic Oak 2026',
                'Bộ sưu tập gỗ sồi sáng màu gồm kệ tivi, bàn trà và tủ trang trí, ưu đãi 15% tuần đầu.',
                "Nordic Oak 2026 gồm 12 sản phẩm làm từ gỗ sồi Mỹ sấy đạt chuẩn, hoàn thiện sơn gốc nước an toàn.\n\nTừ nay đến hết tháng, khách hàng đặt trước được giảm 15% và miễn phí lắp đặt trong nội thành.\n\nTrưng bày tại showroom Quận 10 và đặt hàng trực tuyến trên website VESTA.",
                3, 'published', 1],
            ['bo-tri-ban-an-can-ho', 'cam-hung-thiet-ke', 'Bố trí bàn ăn cho căn hộ chung cư',
                'Bàn tròn, bàn mở rộng hay bàn dựa tường — chọn sao cho hợp diện tích và thói quen gia đình.',
                "Gia đình 2–4 người nên chọn bàn tròn đường kính 90–110 cm, dễ di chuyển và không có góc cạnh.\n\nNếu thường tiếp khách, bàn mở rộng là giải pháp linh hoạt: thu gọn hằng ngày, kéo dài khi cần.\n\nĐèn thả trần đặt cách mặt bàn 70–80 cm tạo điểm nhấn và ánh sáng ấm cho bữa ăn.",
                5, 'published', 20],
            ['chuong-trinh-tri-an-khach-hang', 'tin-vesta', 'Chương trình tri ân khách hàng cuối năm',
                'Bản nháp — nội dung chương trình đang được hoàn thiện.',
                "Chi tiết chương trình sẽ được cập nhật sau khi phòng marketing duyệt.",
                4, 'draft', 0],
            ['xu-huong-mau-sac-2025', 'cam-hung-thiet-ke', 'Xu hướng màu sắc nội thất 2025',
                'Bài viết cũ đã được lưu trữ.',
                "Gam màu đất, xanh rêu và kem sữa là ba màu nổi bật của năm 2025.",
                2, 'archived', 300],
        ];
    }

    /** [email, fullName] — khách hàng mẫu dùng cho bình luận / đánh giá. */
    public const REVIEWERS = [
        ['demo.reviewer.1@vesta.example.invalid', 'Nguyễn Minh Anh'],
        ['demo.reviewer.2@vesta.example.invalid', 'Trần Quốc Bảo'],
        ['demo.reviewer.3@vesta.example.invalid', 'Lê Thu Hà'],
        ['demo.reviewer.4@vesta.example.invalid', 'Phạm Gia Huy'],
        ['demo.reviewer.5@vesta.example.invalid', 'Võ Ngọc Lan'],
    ];

    /** [newsSlug, reviewerIndex, content, status, hoursAgo] */
    public const COMMENTS = [
        ['5-cach-chon-sofa-cho-phong-khach-nho', 0, 'Bài viết rất hữu ích, nhà mình 18 m² đã chọn sofa văng 3 chỗ màu be, nhìn rộng hẳn.', 'approved', 30],
        ['5-cach-chon-sofa-cho-phong-khach-nho', 1, 'Mẹo đo cửa thang máy quá chuẩn, lần trước mình phải trả hàng vì không lọt.', 'approved', 26],
        ['5-cach-chon-sofa-cho-phong-khach-nho', 2, 'Cho mình hỏi sofa góc L ngắn nhất VESTA có kích thước bao nhiêu?', 'pending', 3],
        ['phong-cach-japandi-la-gi', 3, 'Mình rất thích Japandi, mong VESTA có thêm bài phối đồ phòng ngủ.', 'approved', 80],
        ['phong-cach-japandi-la-gi', 4, 'Link mua hàng giá rẻ tại đây!!!', 'rejected', 60],
        ['bao-quan-do-go-mua-nom', 0, 'Mùa nồm Hà Nội đúng là ác mộng, cảm ơn các mẹo nhỏ này.', 'approved', 150],
        ['bao-quan-do-go-mua-nom', 2, 'Sáp ong mua ở đâu vậy shop?', 'pending', 5],
        ['ve-sinh-sofa-vai-tai-nha', 1, 'Đã thử cách xử lý vết cà phê, sạch được khoảng 80%.', 'approved', 200],
        ['bo-suu-tap-nordic-oak-2026', 3, 'Kệ tivi Nordic Oak đẹp quá, cuối tuần mình qua showroom xem.', 'approved', 10],
        ['bo-suu-tap-nordic-oak-2026', 4, 'Ưu đãi 15% có áp dụng mua online không ạ?', 'pending', 2],
        ['bo-tri-ban-an-can-ho', 0, 'Nội dung trùng với bài trước.', 'hidden', 400],
    ];

    /** [reviewerIndex, rating, content, status, hoursAgo] — gán vòng tròn cho sản phẩm đang bán. */
    public const REVIEWS = [
        [0, 5, 'Sofa êm, màu be ngoài đời đẹp hơn ảnh. Giao hàng và lắp đặt rất nhanh.', 'approved', 48],
        [1, 4, 'Chất lượng tốt, đường may chắc chắn. Trừ 1 sao vì giao trễ 1 ngày.', 'approved', 72],
        [2, 5, 'Gỗ thơm, hoàn thiện kỹ, nhân viên tư vấn nhiệt tình.', 'approved', 100],
        [3, 3, 'Sản phẩm ổn nhưng màu hơi đậm hơn so với hình.', 'approved', 130],
        [4, 5, 'Rất hài lòng, sẽ ủng hộ thêm bàn trà cùng bộ.', 'pending', 4],
        [0, 2, 'Mặt bàn bị trầy nhẹ khi nhận, đã báo shop đổi.', 'approved', 220],
        [1, 1, 'Quảng cáo spam, mua ngay tại web khác.', 'rejected', 20],
        [2, 4, 'Kích thước vừa phòng, lắp ráp dễ.', 'approved', 300],
        [3, 5, 'Đẹp và chắc, đáng tiền.', 'approved', 330],
        [4, 4, 'Ổn trong tầm giá.', 'hidden', 360],
    ];

    /** [fullName, email, phone, subject, message, status, reply, hoursAgo] */
    public const CONTACTS = [
        ['Nguyễn Văn An', 'an.nguyen@example.com', '0901234567', 'Tư vấn sofa góc chữ L',
            'Phòng khách nhà tôi dài 4m, rộng 3,2m. Nhờ VESTA tư vấn mẫu sofa góc phù hợp và báo giá giúp.', 'unread', null, 2],
        ['Trần Thị Bích', 'bich.tran@example.com', '0912345678', 'Bảo hành bàn ăn',
            'Bàn ăn mua tháng 3 bị bong lớp sơn ở mép, tôi muốn yêu cầu bảo hành.', 'replied',
            'Chào chị Bích, VESTA đã ghi nhận và kỹ thuật viên sẽ liên hệ chị trong hôm nay để hẹn lịch kiểm tra.', 26],
        ['Lê Hoàng Long', 'long.le@example.com', null, 'Hợp tác dự án căn hộ',
            'Công ty chúng tôi cần nội thất trọn gói cho 40 căn hộ mẫu, mong được gặp bộ phận dự án.', 'read', null, 50],
        ['Phạm Thu Trang', 'trang.pham@example.com', '0987654321', 'Giờ mở cửa showroom',
            'Showroom Quận 10 có mở cửa ngày lễ không ạ?', 'replied',
            'Chào chị Trang, showroom mở cửa tất cả các ngày lễ từ 9:00 đến 20:00.', 75],
        ['Võ Minh Khang', 'khang.vo@example.com', '0938111222', 'Đổi màu vải sofa',
            'Tôi đặt sofa màu xám, có thể đổi sang màu kem trước khi giao không?', 'unread', null, 6],
        ['Đặng Ngọc Mai', 'mai.dang@example.com', null, 'Góp ý website',
            'Website dễ dùng, mong có thêm bộ lọc theo kích thước sản phẩm.', 'archived', null, 400],
        ['Bùi Quang Vinh', 'vinh.bui@example.com', '0977333444', 'Giao hàng tỉnh',
            'VESTA có giao hàng và lắp đặt tại Bình Dương không?', 'read', null, 120],
    ];
}
