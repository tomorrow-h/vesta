import { Route } from 'react-router'

import PublicLayout from '../layouts/PublicLayout'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import { ROUTES } from './paths'

import Home from '../pages/public/Home'
import About from '../pages/public/About'
import FAQ from '../pages/public/FAQ'
import ProductPage from '../pages/public/product/ProductPage'
import ProductDetail from '../pages/public/product/ProductDetail'
import CartPage from '../pages/public/cart/CartPage'
import CheckoutPage from '../pages/public/cart/CheckoutPage'
import OrderSuccessPage from '../pages/public/cart/OrderSuccessPage'
import PaymentResultPage from '../pages/public/cart/PaymentResultPage'
import News from '../pages/public/News'
import NewsDetail from '../pages/public/news/NewsDetail'
import Contact from '../pages/public/Contact'
import AccountOrdersPage, { AccountOrderDetailRoute } from '../pages/public/account/AccountOrdersPage'

export const publicRoutes = (
    <Route element={<PublicLayout />}>
        <Route path={ROUTES.HOME} element={<Home />} />
        <Route path={ROUTES.ABOUT} element={<About />} />
        <Route path={ROUTES.FAQ} element={<FAQ />} />
        <Route path={ROUTES.PRODUCTS} element={<ProductPage />} />
        <Route path={ROUTES.PRODUCT_DETAIL} element={<ProductDetail />} />
        <Route path={ROUTES.CART} element={<CartPage />} />
        <Route path={ROUTES.CHECKOUT} element={<CheckoutPage />} />
        <Route path={ROUTES.ORDER_SUCCESS} element={<OrderSuccessPage />} />
        <Route path={ROUTES.PAYMENT_RESULT} element={<PaymentResultPage />} />
        <Route path={ROUTES.NEWS} element={<News />} />
        <Route path={ROUTES.NEWS_DETAIL} element={<NewsDetail />} />
        <Route path={ROUTES.CONTACT} element={<Contact />} />
        <Route
            element={
                <ProtectedRoute
                    allowedRoles={['CUSTOMER']}
                    redirectTo={ROUTES.ADMIN_ORDERS}
                />
            }
        >
            <Route path={ROUTES.ORDERS_HISTORY} element={<AccountOrdersPage />} />
            <Route path={ROUTES.ORDER_DETAIL} element={<AccountOrderDetailRoute />} />
        </Route>
    </Route>
)
