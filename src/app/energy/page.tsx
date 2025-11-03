
import { PageHeader } from "@/components/shared/page-header";

export default function EnergyPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Energy"
        description="Monitor and manage energy consumption and costs."
      />
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Energy tracking coming soon
          </h3>
          <p className="text-sm text-muted-foreground">
            This section will allow you to monitor energy usage and related expenses.
          </p>
        </div>
      </div>
    </div>
  );
}
