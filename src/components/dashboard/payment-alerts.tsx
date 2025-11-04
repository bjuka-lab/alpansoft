"use client";

import * as React from "react";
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
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";

type PaymentAlert = {
  id: string;
  description: string;
  dueDate: { seconds: number; nanoseconds: number; };
  amount: number;
  isOverdue: boolean;
};

export function PaymentAlerts() {
  const { firestore, user } = useFirebase();

  const alertsRef = useMemoFirebase(
    () => (user ? collection(firestore, "users", user.uid, "paymentAlerts") : null),
    [firestore, user]
  );
  const { data: paymentAlerts } = useCollection<PaymentAlert>(alertsRef);
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };
  const formatDate = (timestamp: { seconds: number; nanoseconds: number; }) => {
    if (!timestamp) return "";
    const date = new Date(timestamp.seconds * 1000);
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
        {(paymentAlerts || []).map((alert, index) => (
          <React.Fragment key={alert.id}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                {alert.isOverdue ? (
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                ) : (
                  <Clock className="h-5 w-5 text-muted-foreground" />
                )}
                <div>
                  <p className="font-medium">{alert.description}</p>
                  <p className="text-sm text-muted-foreground">
                    Due: {formatDate(alert.dueDate)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={cn(
                    "font-semibold",
                    alert.isOverdue && "text-destructive"
                  )}
                >
                  {formatCurrency(alert.amount)}
                </p>
                <p
                  className={cn(
                    "text-sm font-bold",
                    alert.isOverdue
                      ? "text-destructive"
                      : "text-muted-foreground"
                  )}
                >
                  {alert.isOverdue ? "Overdue" : "Upcoming"}
                </p>
              </div>
            </div>
            {index < (paymentAlerts || []).length - 1 && <Separator />}
          </React.Fragment>
        ))}
        {!(paymentAlerts || []).length && (
          <p className="text-sm text-muted-foreground text-center">No payment alerts.</p>
        )}
      </CardContent>
    </Card>
  );
}
