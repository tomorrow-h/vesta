export const ROUTES = {
    // Trang công khai
    HOME: '/',
    ABOUT: '/about',
    FAQ: '/faq',
    CONTACT: '/contact',
    ACCOUNT: '/account',
    ACCOUNT_ADDRESSES: '/account/addresses',

    // Sản phẩm
    PRODUCTS: '/products',
    PRODUCT_DETAIL: '/products/:id',

    // Tin tức
    NEWS: '/news',
    NEWS_DETAIL: '/news/:id',

    // Giỏ hàng và đặt hàng
    CART: '/cart',
    CHECKOUT: '/checkout',
    ORDER_SUCCESS: '/order-success',
    ORDERS: '/my-orders',
    ORDER_DETAIL: '/account/orders/:id',
    PAYMENT_RESULT: "/payment-result",

    // Tài khoản
    LOGIN: '/login',
    REGISTER: '/register',
    PROFILE: '/profile',
    CHANGE_PASSWORD: '/change-password',
    ORDERS_HISTORY: '/account/orders',

    // Trang quản trị
    ADMIN: '/admin',
    ADMIN_LOGIN: '/admin/login',
    ADMIN_SALES_HISTORY: '/admin/sales-history',
    ADMIN_HOME: '/admin/homepage',
    ADMIN_ABOUT: '/admin/about',
    ADMIN_CONTACT: '/admin/contact',
    ADMIN_CONTACT_DETAIL: '/admin/contact/:id',
    ADMIN_ORDERS: '/admin/orders',
    ADMIN_ORDER_DETAIL: '/admin/orders/:id',
    ADMIN_CARTS: '/admin/carts',
    ADMIN_CATEGORIES: '/admin/categories',
    ADMIN_PRODUCTS: '/admin/products',
    ADMIN_NEWS_CATEGORIES: '/admin/news-categories',
    ADMIN_NEWS: '/admin/news',
    ADMIN_NEWS_NEW: '/admin/news/new',
    ADMIN_NEWS_EDIT: '/admin/news/:id/edit',
    ADMIN_NEWS_SEO: '/admin/news/:id/seo',
    ADMIN_COMMENTS: '/admin/comments',
    ADMIN_QUESTIONS: '/admin/questions',
    ADMIN_USERS: '/admin/users',
};

// Build URLs from the same route templates used by React Router.
export const routeTo = {
    productDetail: id => ROUTES.PRODUCT_DETAIL.replace(':id', encodeURIComponent(id)),
    newsDetail: slug => ROUTES.NEWS_DETAIL.replace(':id', encodeURIComponent(slug)),
    orderDetail: id => ROUTES.ORDER_DETAIL.replace(':id', encodeURIComponent(id)),
    adminOrderDetail: id => `${ROUTES.ADMIN_ORDERS}?order=${encodeURIComponent(id)}`,
    adminContactDetail: id => ROUTES.ADMIN_CONTACT_DETAIL.replace(':id', encodeURIComponent(id)),
    adminNewsEdit: id => ROUTES.ADMIN_NEWS_EDIT.replace(':id', encodeURIComponent(id)),
    adminNewsSeo: id => ROUTES.ADMIN_NEWS_SEO.replace(':id', encodeURIComponent(id)),
};
