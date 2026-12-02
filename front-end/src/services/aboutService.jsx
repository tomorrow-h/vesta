import { aboutContentEn } from "../i18n/about-en";
import { siteContentService } from './siteContentService';

export const DEFAULT_ABOUT_DATA = {
  title: 'Về Nội Thất Vesta',
  status: 'published',
  imagePath: '',
  metaTitle: 'Giới thiệu | Nội Thất Vesta',
  metaDescription:
    'Câu chuyện thương hiệu, triết lý thiết kế và quy trình chế tác nội thất gỗ tinh tế tại Vesta.',
  content: {
    eyebrow: 'VESTA INTERIOR · EST. 2016',
    heroHeading: 'Kiến tạo không gian sống ấm áp & bền vững.',
    heroSubtitle:
      'Mỗi sản phẩm nội thất tại Vesta là sự giao hòa giữa chất liệu gỗ tự nhiên tuyển chọn, tay nghề thủ công tinh xảo và tinh thần tối giản hiện đại.',
    storyTitle: 'Triết lý & Câu chuyện thương hiệu',
    storyLead:
      'Chúng tôi tin rằng một ngôi nhà đẹp không nằm ở sự phô trương, mà ở cảm giác bình yên mỗi khi bạn trở về.',
    storyBody:
      'Khởi nguồn từ một xưởng mộc nhỏ tại Đà Nẵng năm 2016, Vesta ra đời với khát vọng mang đến những món đồ nội thất có tuổi đời hàng chục năm, phù hợp với vóc dáng và nếp sống của gia đình Việt.\n\nTừ khâu chọn phôi gỗ đạt chuẩn FSC, sấy khô chống cong vênh đến từng đường bo góc mềm mại, đội ngũ kiến trúc sư và nghệ nhân của Vesta luôn đặt trải nghiệm sử dụng lâu dài lên hàng đầu.',
    stats: [
      { value: '10+', label: 'Năm kinh nghiệm chế tác' },
      { value: '4.500+', label: 'Không gian đã hoàn thiện' },
      { value: '100%', label: 'Gỗ nguồn gốc minh bạch' },
      { value: '24 tháng', label: 'Bảo hành kết cấu toàn diện' },
    ],
    values: [
      {
        title: 'Chất liệu trung thực',
        description:
          'Ưu tiên gỗ tự nhiên, vải dệt thoáng khí và lớp hoàn thiện an toàn cho sức khỏe gia đình.',
      },
      {
        title: 'Thiết kế vượt thời gian',
        description:
          'Tỷ lệ hài hòa, bảng màu ấm trung tính giúp sản phẩm dễ phối hợp và không lỗi mốt.',
      },
      {
        title: 'Hoàn thiện tỉ mỉ',
        description:
          'Mỗi mối ghép, đường may đều trải qua quy trình kiểm định chất lượng 3 bước trước khi xuất xưởng.',
      },
    ],
    process: [
      {
        step: '01',
        title: 'Lắng nghe & Tư vấn',
        description:
          'Khảo sát mặt bằng, nắm bắt thói quen sinh hoạt và ngân sách của gia đình bạn.',
      },
      {
        step: '02',
        title: 'Đề xuất chất liệu',
        description:
          'Lựa chọn tông gỗ, vải bọc và phối cảnh ánh sáng hài hòa với tổng thể căn nhà.',
      },
      {
        step: '03',
        title: 'Chế tác tại xưởng',
        description:
          'Sản xuất trực tiếp bởi đội ngũ thợ lành nghề, cập nhật tiến độ minh bạch.',
      },
      {
        step: '04',
        title: 'Bàn giao & Hậu mãi',
        description:
          'Vận chuyển, lắp đặt tận nơi và đồng hành bảo trì trong suốt quá trình sử dụng.',
      },
    ],
    showroom: {
      title: 'Ghé thăm Showroom Vesta',
      address: '123 Nguyễn Văn Linh, Hải Châu, Đà Nẵng',
      hours: '08:30 – 20:30 (Thứ 2 – Chủ nhật)',
      phone: '0900 000 000',
      email: 'lienhe@toamnoithat.vn',
      ctaText: 'Đặt lịch tư vấn không gian',
    },
  },
};

export function parseAboutResponse(response, locale = "vi") {
  const defaults = locale === "en" ? { ...DEFAULT_ABOUT_DATA, ...aboutContentEn } : DEFAULT_ABOUT_DATA;
  const page = response?.data?.pages?.about ?? null;
  if (!page) {
    return structuredClone(defaults);
  }

  let parsedContent = {};
  if (typeof page.content === 'string' && page.content.trim() !== '') {
    try {
      const decoded = JSON.parse(page.content);
      if (decoded && typeof decoded === 'object') {
        parsedContent = decoded;
      }
    } catch {
      parsedContent = { storyBody: page.content };
    }
  } else if (page.content && typeof page.content === 'object') {
    parsedContent = page.content;
  }

  return {
    title: page.title || defaults.title,
    status: page.status || 'published',
    imagePath: page.imagePath ?? page.image_path ?? '',
    metaTitle: page.metaTitle ?? page.meta_title ?? defaults.metaTitle,
    metaDescription:
      page.metaDescription ??
      page.meta_description ??
      defaults.metaDescription,
    content: {
      ...defaults.content,
      ...parsedContent,
      stats:
        Array.isArray(parsedContent.stats)
          ? parsedContent.stats
          : defaults.content.stats,
      values:
        Array.isArray(parsedContent.values)
          ? parsedContent.values
          : defaults.content.values,
      process:
        Array.isArray(parsedContent.process)
          ? parsedContent.process
          : defaults.content.process,
      showroom: {
        ...defaults.content.showroom,
        ...(parsedContent.showroom || {}),
      },
    },
  };
}

export const aboutService = {
  getPublic() {
    return siteContentService.getPages(['about']);
  },

  async getAdmin() {
    const response = await siteContentService.getAdminPages();
    return parseAboutResponse(response);
  },

  saveAdmin(data) {
    const payload = {
      title: data.title,
      content: JSON.stringify(data.content),
      image_path: data.imagePath || '',
      meta_title: data.metaTitle || '',
      meta_description: data.metaDescription || '',
      status: data.status || 'published',
    };

    return siteContentService.savePage('about', payload);
  },
};

export default aboutService;