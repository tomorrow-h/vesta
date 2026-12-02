import { Routes, Route } from 'react-router'

import { publicRoutes } from './PublicRoutes'
import { authRoutes } from './AuthRoutes'
import { adminRoutes } from './AdminRoutes'

import NotFound from '../pages/public/common/NotFound'
import CompanyLayout from '../layouts/CompanyLayout'

export default function AppRoutes() {
    return (
        <Routes>
            <Route element={<CompanyLayout />}>
                {publicRoutes}
                {authRoutes}
                <Route path="*" element={<NotFound />} />
            </Route>
            {adminRoutes}
        </Routes>
    )
}
