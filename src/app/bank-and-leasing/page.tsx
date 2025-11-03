import { PageHeader } from "@/components/shared/page-header";

export default function BankAndLeasingPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Bank and Leasing"
        description="Manage bank accounts and leasing agreements."
      />
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Bank and leasing management coming soon
          </h3>
          <p className="text-sm text-muted-foreground">
            This section will allow you to manage banking and leasing details.
          </p>
        </div>
      </div>
    </div>
  );
}
