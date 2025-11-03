
import {
  mockIncome,
  mockExpenses,
  mockEnergyBills,
  mockTaxBills,
  mockBankAndLeasingBills,
} from "@/lib/data";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
} from "lucide-react";

export function SummaryCards() {
  const totalIncome = mockIncome.reduce((sum, item) => sum + item.amount, 0);

  const materialExpenses = mockExpenses.filter(
    (exp) => exp.category === "Materials"
  );
  const employeeSalaries = mockExpenses.filter(
    (exp) => exp.category === "Salaries"
  );

  const totalExpenses =
    materialExpenses.reduce((sum, item) => sum + item.amount, 0) +
    employeeSalaries.reduce((sum, item) => sum + item.amount, 0) +
    mockEnergyBills.reduce((sum, item) => sum + item.value, 0) +
    mockTaxBills.reduce((sum, item) => sum + item.value, 0) +
    mockBankAndLeasingBills.reduce((sum, item) => sum + item.value, 0);

  const netBalance = totalIncome - totalExpenses;

  const allBills = [
    ...materialExpenses.map((bill) => ({
      amount: bill.amount,
      status: bill.status,
    })),
    ...mockEnergyBills.map((bill) => ({
      amount: bill.value,
      status: bill.status,
    })),
    ...mockTaxBills.map((bill) => ({ amount: bill.value, status: bill.status })),
    ...mockBankAndLeasingBills.map((bill) => ({
      amount: bill.value,
      status: bill.status,
    })),
  ];

  const totalPaid = allBills
    .filter((bill) => bill.status === "Paid")
    .reduce((sum, bill) => sum + bill.amount, 0);

  const totalUnpaid = allBills
    .filter((bill) => bill.status === "Unpaid")
    .reduce((sum, bill) => sum + bill.amount, 0);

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
          <CheckCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(totalPaid)}</div>
          <p className="text-xs text-muted-foreground">Sum of all paid bills</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Unpaid</CardTitle>
          <XCircle className="h-4 w-4 text-destructive" />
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
