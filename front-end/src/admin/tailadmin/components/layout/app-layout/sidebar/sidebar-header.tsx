import { SidebarHeader } from "@/admin/tailadmin/components/ui/sidebar";
import { useTranslations } from "@/admin/tailadmin/i18n";
import logo from "@/assets/logo.png";
import { Link } from "react-router";

export default function AppSidebarHeader({
  showContent,
}: {
  showContent: boolean;
}) {
  const t = useTranslations("admin");
  return (
    <SidebarHeader className="shrink-0 px-5 py-6">
      <Link to="/admin" className="admin-brand flex" aria-label="VESTA">
        <img className="admin-brand__logo" src={logo} alt="" />
        {showContent && (
          <span className="admin-brand__text">
            <strong>VESTA</strong>
            <span>{t("brandSubtitle")}</span>
          </span>
        )}
      </Link>
    </SidebarHeader>
  );
}
