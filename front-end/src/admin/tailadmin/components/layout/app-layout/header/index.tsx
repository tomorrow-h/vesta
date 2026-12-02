import NotificationDropdown from "@/admin/tailadmin/components/shared/header/notification-dropdown";
import ThemeToggleButton from "@/admin/tailadmin/components/shared/header/theme-toggler";
import UserDropdown from "@/admin/tailadmin/components/shared/header/user-dropdown";
import { Button } from "@/admin/tailadmin/components/ui/button";
import { useSidebar } from "@/admin/tailadmin/components/ui/sidebar";
import { useTranslations } from "@/admin/tailadmin/i18n";
import {
  HorizontalDotsIcon,
  MenuTwoIcon,
  XIcon,
} from "@/admin/tailadmin/icons";
import { cn } from "@/admin/tailadmin/utils";
import { useState } from "react";
import { Link } from "react-router";
import logo from "@/assets/logo.png";

export default function AppHeader() {
  const t = useTranslations("header");
  const [isApplicationMenuOpen, setApplicationMenuOpen] = useState(false);
  const { openMobile, toggleSidebar } = useSidebar();

  const toggleApplicationMenu = () => {
    setApplicationMenuOpen(!isApplicationMenuOpen);
  };

  return (
    <header className="sticky top-0 z-50 flex w-full shrink-0 border-gray-200 bg-white xl:border-b dark:border-gray-800 dark:bg-gray-900">
      <div className="flex grow flex-col items-center justify-between xl:flex-row xl:px-6">
        {/* Left side content */}
        <div className="flex w-full items-center justify-between gap-2 border-b border-gray-200 px-3 py-3 sm:gap-4 xl:justify-normal xl:border-b-0 xl:px-0 xl:py-4 dark:border-gray-800">
          <Button
            variant="outline"
            size="icon"
            className="text-gray-500 lg:size-11 dark:text-gray-400"
            onClick={toggleSidebar}
            aria-label={t("toggleSidebar")}
          >
            {openMobile ? (
              <XIcon className="size-6" />
            ) : (
              <MenuTwoIcon className="size-auto! rtl:-scale-x-100" />
            )}
          </Button>
          <Link
            to="/admin"
            className="admin-brand flex xl:hidden"
            aria-label="VESTA"
          >
            <img className="admin-brand__logo" src={logo} alt="" />
            <span className="admin-brand__text">
              <strong>VESTA</strong>
            </span>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleApplicationMenu}
            aria-label={t("toggleApplicationMenu")}
            className="text-gray-700 xl:hidden dark:text-gray-400"
          >
            <HorizontalDotsIcon />
          </Button>

        </div>

        {/* Right side content */}
        <div
          className={cn(
            "flex w-full items-center justify-between gap-4 px-5 py-4 shadow-theme-md xl:flex xl:justify-end xl:px-0 xl:shadow-none",
            isApplicationMenuOpen ? "flex" : "hidden",
          )}
        >
          <div className="flex items-center gap-2 2xsm:gap-3">
            <ThemeToggleButton />

            <NotificationDropdown />
          </div>

          <UserDropdown />
        </div>
      </div>
    </header>
  );
}
