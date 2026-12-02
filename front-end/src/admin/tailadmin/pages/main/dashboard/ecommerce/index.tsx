import { useTranslations } from "@/admin/tailadmin/i18n";
import { PageMeta } from "@/admin/tailadmin/components/shared/page-meta";
import DemographicCard from "./components/demographic-card";
import EcommerceMetrics from "./components/metrics";
import MonthlySalesChart from "./components/monthly-sales-chart";
import MonthlyTarget from "./components/monthly-target";
import RecentOrders from "./components/recent-orders";
import StatisticsChart from "./components/statistics-chart";

export default function EcommercePage() {
  const t = useTranslations("admin");
  return (
    <>
      <PageMeta
        title={`${t("dashboard")} | VESTA`}
        description={t("demoNotice")}
      />

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12 space-y-6 xl:col-span-7">
          <EcommerceMetrics />

          <MonthlySalesChart />
        </div>

        <div className="col-span-12 xl:col-span-5">
          <MonthlyTarget />
        </div>

        <div className="col-span-12">
          <StatisticsChart />
        </div>

        <div className="col-span-12 xl:col-span-5">
          <DemographicCard />
        </div>

        <div className="col-span-12 xl:col-span-7">
          <RecentOrders />
        </div>
      </div>
    </>
  );
}
