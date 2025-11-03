import { SummaryCards } from "@/components/dashboard/summary-cards";
import { MaterialsChart } from "@/components/dashboard/materials-chart";
import { PaymentAlerts } from "@/components/dashboard/payment-alerts";
import { PageHeader } from "@/components/shared/page-header";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Dashboard" />
      <SummaryCards />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <MaterialsChart />
        <PaymentAlerts />
      </div>
    </div>
  );
}
