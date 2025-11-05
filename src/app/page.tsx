"use client";

import * as React from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { seedDatabaseAction } from "@/app/actions/seed";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

import { SummaryCards } from "@/components/dashboard/summary-cards";
import { MaterialsChart } from "@/components/dashboard/materials-chart";
import { PaymentAlerts } from "@/components/dashboard/payment-alerts";
import { PageHeader } from "@/components/shared/page-header";

const initialState = {
  message: "",
};

function SeedButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Seeding..." : "Seed Sample Data"}
    </Button>
  );
}

export default function DashboardPage() {
  const { toast } = useToast();
  const [state, formAction] = useActionState(seedDatabaseAction, initialState);

  React.useEffect(() => {
    if (state?.message) {
      toast({
        title: "Database Seeding",
        description: state.message,
      });
    }
  }, [state, toast]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Dashboard"
        actions={
          <form action={formAction}>
            <SeedButton />
          </form>
        }
      />
      <SummaryCards />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <MaterialsChart />
        <PaymentAlerts />
      </div>
    </div>
  );
}
