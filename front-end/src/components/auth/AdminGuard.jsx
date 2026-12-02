import { useUiTranslations } from "@/i18n/ui";
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../contexts/AuthContext'
import { ROUTES } from '../../routes/paths'

export function hasAdminRole(user) {
    const role = String(user?.role || '').toUpperCase()
    return role === 'ADMIN' || role === 'ROLE_ADMIN'
}

export default function AdminGuard() {
    const tUi = useUiTranslations();
    const { user, loading } = useAuth()
    const location = useLocation()

    if (loading) {
        return <p className="site-admin-login">{tUi("checkingYourSession")}</p>
    }

    if (!user) {
        return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
    }

    if (!hasAdminRole(user)) {
        return <Navigate to="/" replace />
    }

    return <Outlet />
}
