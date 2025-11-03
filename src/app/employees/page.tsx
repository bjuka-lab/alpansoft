
import { PageHeader } from "@/components/shared/page-header";

export default function EmployeesPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Employees"
        description="Manage employee data and salary payments."
      />
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Employee management coming soon
          </h3>
          <p className="text-sm text-muted-foreground">
            This section will allow you to manage employee information and track salary payments.
          </p>
        </div>
      </div>
    </div>
  );
}
