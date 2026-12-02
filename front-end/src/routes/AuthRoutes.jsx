import { Route } from 'react-router'

import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import AdminLogin from '../pages/admin/auth/AdminLogin'

import { ROUTES } from './paths'

export const authRoutes = (
    <>
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Register />} />
        <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLogin />} />
    </>
)