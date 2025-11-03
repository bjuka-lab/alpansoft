
import { PageHeader } from "@/components/shared/page-header";

export default function MaterialsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Materials"
        description="Manage material inventory and purchasing."
      />
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Materials management coming soon
          </h3>
          <p className="text-sm text-muted-foreground">
            This section will allow you to manage material inventory and purchasing.
          </p>
        </div>
      </div>
    </div>
  );
}
