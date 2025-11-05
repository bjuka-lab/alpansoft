
"use client";

import * as React from "react";
import { useFirebase } from "@/firebase";
import { seedDatabase } from "@/lib/seed";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

import { SummaryCards } from "@/components/dashboard/summary-cards";
import { MaterialsChart } from "@/components/dashboard/materials-chart";
import { PaymentAlerts } from "@/components/dashboard/payment-alerts";
import { PageHeader } from "@/components/shared/page-header";

export default function DashboardPage() {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = React.useState(false);

  const handleSeed = async () => {
    if (!firestore || !user) {
      toast({
        title: "Error",
        description: "You must be logged in to seed the database.",
        variant: "destructive",
      });
      return;
    }
    setIsSeeding(true);
    try {
      await seedDatabase(firestore, user.uid);
      toast({
        title: "Success",
        description: "Sample data has been added to your database.",
      });
    } catch (error) {
      console.error("Error seeding database:", error);
      toast({
        title: "Error",
        description: "Failed to seed the database.",
        variant: "destructive",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Dashboard"
        actions={
          <Button onClick={handleSeed} disabled={isSeeding}>
            {isSeeding ? "Seeding..." : "Seed Sample Data"}
          </Button>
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

    