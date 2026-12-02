import { Navigate, Route, useParams } from 'react-router'

import AdminGuard from '../components/auth/AdminGuard.jsx'
import AdminLayout from '../layouts/AdminLayout'

import AdminDashboard from '../pages/admin/dashboard/Dashboard.jsx'
import SalesHistory from '../pages/admin/dashboard/SalesHistory'
import ProductManagement from '../pages/admin/products/ProductManagement'
import CategoryManagement from '../pages/admin/categories/CategoryManagement'
import OrderManagement from '../pages/admin/order/OrderManagement'
import CartManagement from '../pages/admin/cart/CartManagement'
import UserManagement from '../pages/admin/users/UserManagement'

import HomeManagement from '../pages/admin/homepage/HomeManagement'
import AboutManagement from '../pages/admin/about/AboutManagement'
import FaqManagement from '../pages/admin/faq/FaqManagement'
import ContactManagement from '../pages/admin/contacts/ContactManagement'
import ContactDetail from '../pages/admin/contacts/ContactDetail'

import NewsCategories from '../pages/admin/news/NewsCategories'
import NewsManagement from '../pages/admin/news/NewsManagement'
import NewsEditor from '../pages/admin/news/NewsEditor'
import NewsSeo from '../pages/admin/news/NewsSeo'
import CommentManagement from '../pages/admin/comments/CommentManagement'

import { ROUTES, routeTo } from './paths'

function AdminOrderDetailRoute() {
    const { id } = useParams()
    return <Navigate to={routeTo.adminOrderDetail(id)} replace />
}

export const adminRoutes = (
    <Route element={<AdminGuard />}>
        <Route path={ROUTES.ADMIN} element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path={ROUTES.ADMIN_SALES_HISTORY} element={<SalesHistory />} />

            <Route path={ROUTES.ADMIN_PRODUCTS} element={<ProductManagement />} />
            <Route path={ROUTES.ADMIN_ORDERS} element={<OrderManagement />} />
            <Route path={ROUTES.ADMIN_ORDER_DETAIL} element={<AdminOrderDetailRoute />} />
            <Route path={ROUTES.ADMIN_CATEGORIES} element={<CategoryManagement />} />
            <Route path={ROUTES.ADMIN_CARTS} element={<CartManagement />} />
            <Route path={ROUTES.ADMIN_NEWS_CATEGORIES} element={<NewsCategories />} />
            <Route path={ROUTES.ADMIN_NEWS} element={<NewsManagement />} />
            <Route path={ROUTES.ADMIN_NEWS_NEW} element={<NewsEditor />} />
            <Route path={ROUTES.ADMIN_NEWS_EDIT} element={<NewsEditor />} />
            <Route path={ROUTES.ADMIN_NEWS_SEO} element={<NewsSeo />} />
            <Route path={ROUTES.ADMIN_COMMENTS} element={<CommentManagement />} />
            <Route path={ROUTES.ADMIN_HOME} element={<HomeManagement />} />
            <Route path={ROUTES.ADMIN_ABOUT} element={<AboutManagement />} />
            <Route path={ROUTES.ADMIN_QUESTIONS} element={<FaqManagement />} />
            <Route path={ROUTES.ADMIN_CONTACT} element={<ContactManagement />} />
            <Route path={ROUTES.ADMIN_CONTACT_DETAIL} element={<ContactDetail />} />
            <Route path={ROUTES.ADMIN_USERS} element={<UserManagement />} />
        </Route>
    </Route>
)
