import { useUiTranslations } from "@/i18n/ui";
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import { ROUTES } from "../../routes/paths";

export default function ProtectedRoute({
  allowedRoles,
  redirectTo = ROUTES.HOME,
}) {
  const tUi = useUiTranslations();
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        {tUi("checkingSignInStatus")}</div>
    );
  }

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
