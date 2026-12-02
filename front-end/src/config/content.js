export const PAGE_KEY = {
  HOME_BANNER: 'home_banner',
  HOME_INTRO: 'home_intro',
  HOME_BANNER_EN: 'home_banner_en',
  HOME_INTRO_EN: 'home_intro_en',
  HOME_CTA: 'home_cta',
  CONTACT_INFO: 'contact_info',
}

/** Tiêu đề lưu trong DB cho các khu vực không có tiêu đề hiển thị. */
export const PAGE_STORED_TITLE = {
  home_intro: 'Giới thiệu ngắn',
  contact_info: 'Thông tin liên hệ',
}

export const NEWS_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
}

export const NEWS_STATUS_LABELS = {
  draft: 'Bản nháp',
  published: 'Đã xuất bản',
  archived: 'Lưu trữ',
}

export const NEWS_CATEGORY_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
}

export const COMMENT_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  HIDDEN: 'hidden',
  REJECTED: 'rejected',
}

export const CONTACT_STATUS = {
  UNREAD: 'unread',
  READ: 'read',
  REPLIED: 'replied',
  ARCHIVED: 'archived',
}

export const CONTACT_STATUS_LABELS = {
  unread: 'Chưa đọc',
  read: 'Đã đọc',
  replied: 'Đã phản hồi',
  archived: 'Đã lưu trữ',
}
