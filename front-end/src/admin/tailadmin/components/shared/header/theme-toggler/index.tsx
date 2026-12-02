import { Button } from "@/admin/tailadmin/components/ui/button";
import { useTheme } from "@/admin/tailadmin/contexts/theme-context";
import { MoonIcon, SunIcon } from "@/admin/tailadmin/icons";

import { useTranslations } from "@/admin/tailadmin/i18n";

export default function ThemeToggleButton() {
  const t = useTranslations("admin");
  const { toggleTheme, theme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon-lg"
      className="relative"
      aria-label={t("theme")}
      onClick={toggleTheme}
    >
      {theme === "dark" ? <SunIcon /> : <MoonIcon />}
    </Button>
  );
}
