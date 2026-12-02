import { Outlet, useLocation } from "react-router";
import AppLayout from "@/admin/tailadmin/components/layout/app-layout";
import { ThemeProvider } from "@/admin/tailadmin/contexts";
import { useTranslations } from "@/admin/tailadmin/i18n";
import { TooltipProvider } from "@/admin/tailadmin/components/ui/tooltip";
import { PageMeta } from "@/admin/tailadmin/components/shared/page-meta";
import { adminNavItems } from "@/config/adminMenu";

function AdminContent() {
  const t = useTranslations("admin");
  const menu = useTranslations("sidebar.items");
  const { pathname } = useLocation();
  const current = adminNavItems.find((item) => item.path === pathname);
  return (
    <AppLayout>
      <PageMeta
        title={`${current ? menu(current.key) : t("title")} | VESTA`}
        description={t("intro")}
      />
      <Outlet />
    </AppLayout>
  );
}

export default function AdminLayout() {
  return (
    <ThemeProvider>
      <TooltipProvider>
        <AdminContent />
      </TooltipProvider>
    </ThemeProvider>
  );
}
