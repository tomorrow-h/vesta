import { useTranslations } from "@/admin/tailadmin/i18n";

/** Replace this route's element with a business page when the module is ready. */
export default function AdminModulePage({ moduleKey }: { moduleKey: string }) {
  const menu = useTranslations("sidebar.items");
  const t = useTranslations("admin");
  return (
    <section className="admin-business">
      <div className="admin-surface">
        <h1 className="mb-2 text-lg font-semibold">{menu(moduleKey)}</h1>
        <p className="admin-text-muted">{t("moduleEmpty")}</p>
      </div>
    </section>
  );
}
