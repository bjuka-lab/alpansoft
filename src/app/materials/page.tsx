"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";

import { mockExpenses, type Expense } from "@/lib/data";
import { PageHeader } from "@/components/shared/page-header";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

export default function MaterialsPage() {
  const router = useRouter();
  const [materialExpenses] = React.useState<Expense[]>(
    mockExpenses.filter((expense) => expense.category === "Materials")
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const handleRowClick = (expenseId: string) => {
    router.push(`/materials/${expenseId}`);
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Materials"
        description="Manage material inventory and purchasing."
      />
      
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Project</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {materialExpenses.map((expense) => (
                <TableRow
                  key={expense.id}
                  onClick={() => handleRowClick(expense.id)}
                  className="cursor-pointer"
                >
                  <TableCell>
                    {format(expense.date, "LLL dd, y")}
                  </TableCell>
                  <TableCell className="font-medium">{expense.description}</TableCell>
                  <TableCell>{expense.category}</TableCell>
                  <TableCell>{expense.client || "-"}</TableCell>
                  <TableCell>{expense.project || "-"}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(expense.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
