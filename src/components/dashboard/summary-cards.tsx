"use client";

import { useMemo } from "react";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Check,
  X,
} from "lucide-react";
import { collection } from "firebase/firestore";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Income = {
  id: string;
  amount: number;
};

type Expense = {
  id: string;
  amount: number;
  status: "Paid" | "Unpaid";
  category: string;
};

export function SummaryCards() {
  const { firestore, user } = useFirebase();

  const incomesRef = useMemoFirebase(
    () => (user ? collection(firestore, "users", user.uid, "incomes") : null),
    [firestore, user]
  );
  const { data: incomes = [] } = useCollection<Income>(incomesRef);

  const expensesRef = useMemoFirebase(
    () => (user ? collection(firestore, "users", user.uid, "expenses") : null),
    [firestore, user]
  );
  const { data: expenses = [] } = useCollection<Expense>(expensesRef);

  const {
    totalIncome,
    totalExpenses,
    netBalance,
    totalPaid,
    totalUnpaid,
  } = useMemo(() => {
    const totalIncome = (incomes || []).reduce((sum, item) => sum + item.amount, 0);
    const totalExpenses = (expenses || []).reduce((sum, item) => sum + item.amount, 0);
    const netBalance = totalIncome - totalExpenses;
    const totalPaid = (expenses || [])
      .filter((bill) => bill.status === "Paid")
      .reduce((sum, bill) => sum + bill.amount, 0);
    const totalUnpaid = (expenses || [])
      .filter((bill) => bill.status === "Unpaid")
      .reduce((sum, bill) => sum + bill.amount, 0);

    return { totalIncome, totalExpenses, netBalance, totalPaid, totalUnpaid };
  }, [incomes, expenses]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Income</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(totalIncome)}
          </div>
          <p className="text-xs text-muted-foreground">From all sources</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
          <TrendingDown className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(totalExpenses)}
          </div>
          <p className="text-xs text-muted-foreground">Across all categories</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(netBalance)}</div>
          <p className="text-xs text-muted-foreground">
            Income minus Expenses
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
          <Check className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(totalPaid)}</div>
          <p className="text-xs text-muted-foreground">Sum of all paid bills</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Unpaid</CardTitle>
          <X className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-destructive">
            {formatCurrency(totalUnpaid)}
          </div>
          <p className="text-xs text-muted-foreground">
            Sum of all unpaid bills
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
