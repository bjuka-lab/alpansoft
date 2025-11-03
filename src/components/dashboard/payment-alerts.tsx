import * as React from "react";
import { mockPaymentAlerts } from "@/lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertTriangle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

export function PaymentAlerts() {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };
  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Alerts</CardTitle>
        <CardDescription>Upcoming and overdue payments.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {mockPaymentAlerts.map((alert, index) => (
          <React.Fragment key={alert.id}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                {alert.status === "Overdue" ? (
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                ) : (
                  <Clock className="h-5 w-5 text-muted-foreground" />
                )}
                <div>
                  <p className="font-medium">{alert.title}</p>
                  <p className="text-sm text-muted-foreground">
                    Due: {formatDate(alert.dueDate)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={cn(
                    "font-semibold",
                    alert.status === "Overdue" && "text-destructive"
                  )}
                >
                  {formatCurrency(alert.amount)}
                </p>
                <p
                  className={cn(
                    "text-sm font-bold",
                    alert.status === "Overdue"
                      ? "text-destructive"
                      : "text-muted-foreground"
                  )}
                >
                  {alert.status}
                </p>
              </div>
            </div>
            {index < mockPaymentAlerts.length - 1 && <Separator />}
          </React.Fragment>
        ))}
      </CardContent>
    </Card>
  );
}
