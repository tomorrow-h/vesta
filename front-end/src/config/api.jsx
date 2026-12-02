export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REGISTER: '/auth/register',
    ME: '/auth/me',
  },

  CATEGORIES: {
    LIST: '/categories',
    DETAIL: (id) => `/categories/${id}`,

    ADMIN_LIST: '/admin/categories',
    CREATE: '/admin/categories',
    UPDATE: (id) => `/admin/categories/${id}`,
    DELETE: (id) => `/admin/categories/${id}`,

    ATTRIBUTES: (categoryId) => `/categories/${categoryId}/attributes`,

    ADMIN_ATTRIBUTES: (categoryId) => `/admin/categories/${categoryId}/attributes`,
  },

  CATEGORY_ATTRIBUTES: {
    UPDATE: (id) => `/admin/category-attributes/${id}`,
    DELETE: (id) => `/admin/category-attributes/${id}`,
  },

  PRODUCTS: {
    LIST: '/products',
    DETAIL: (id) => `/products/${id}`,

    ADMIN_LIST: '/admin/products',
    CREATE: '/admin/products',
    UPDATE: (id) => `/admin/products/${id}`,
    DELETE: (id) => `/admin/products/${id}`,
    ADMIN_DETAIL: (id) => `/admin/products/${id}`,

    UPDATE_THUMBNAIL: (id) => `/admin/products/${id}/thumbnail`,
    ADD_IMAGES: (id) => `/admin/products/${id}/images`,
    DELETE_IMAGE: (id, imageId) => `/admin/products/${id}/images/${imageId}`,

    REVIEWS: (id) => `/products/${id}/reviews`,
  },

  CART: {
    DETAIL: '/cart',
    ITEMS: '/cart/items',
    ITEM: (id) => `/cart/items/${id}`,
    CLEAR: '/cart',
  },

  CONTENT: {
    PAGES: '/pages',
    ADMIN_PAGES: '/admin/pages',
    SAVE_PAGE: key => `/admin/pages/${key}`,
    SUBMIT_CONTACT: '/contact',
  },

  FAQS: { LIST: '/faqs' },

  NEWS: {
    LIST: '/news',
    DETAIL: slug => `/news/${encodeURIComponent(slug)}`,
    COMMENTS: id => `/news/${id}/comments`,
  },

  NEWS_CATEGORIES: {
    LIST: '/news-categories',
  },

  ADMIN: {
    UPLOADS: {
      IMAGE: '/admin/uploads/image',
    },

    DASHBOARD: '/admin/dashboard',

    CONTACTS: {
      LIST: '/admin/contacts',
      DETAIL: (id) => `/admin/contacts/${id}`,
      MARK_READ: (id) => `/admin/contacts/${id}/read`,
      MARK_UNREAD: (id) => `/admin/contacts/${id}/unread`,
      REPLY: (id) => `/admin/contacts/${id}/reply`,
      STATUS: id => `/admin/contacts/${id}/status`,
      DELETE: (id) => `/admin/contacts/${id}`,
    },

    ORDERS: {
      LIST: '/admin/orders',
      DETAIL: (id) => `/admin/orders/${id}`,
      UPDATE_STATUS: (id) => `/admin/orders/${id}/status`,
    },

    NEWS: {
      LIST: '/admin/news',
      DETAIL: (id) => `/admin/news/${id}`,
      CREATE: '/admin/news',
      UPDATE: (id) => `/admin/news/${id}`,
      DELETE: (id) => `/admin/news/${id}`,
    },

    NEWS_CATEGORIES: {
      LIST: '/admin/news-categories',
      DETAIL: (id) => `/admin/news-categories/${id}`,
      CREATE: '/admin/news-categories',
      UPDATE: (id) => `/admin/news-categories/${id}`,
      DELETE: (id) => `/admin/news-categories/${id}`,
    },

    PRODUCT_REVIEWS: {
      LIST: '/admin/product-reviews',
      STATUS: (id) => `/admin/product-reviews/${id}/status`,
      DELETE: (id) => `/admin/product-reviews/${id}`,
    },

    COMMENTS: {
      LIST: '/admin/comments',
      DETAIL: (id) => `/admin/comments/${id}`,
      DELETE: (id) => `/admin/comments/${id}`,
      STATUS: id => `/admin/comments/${id}/status`,
    },

    FAQS: {
      LIST: '/admin/faqs',
      DETAIL: (id) => `/admin/faqs/${id}`,
      CREATE: '/admin/faqs',
      UPDATE: (id) => `/admin/faqs/${id}`,
      DELETE: (id) => `/admin/faqs/${id}`,
    },

    USERS: {
      LIST: '/admin/users',
      CREATE: '/admin/users',
      DETAIL: (id) => `/admin/users/${id}`,
      UPDATE: (id) => `/admin/users/${id}`,
      DELETE: (id) => `/admin/users/${id}`,
    },
    
    CARTS: "/admin/carts",
  },
}
