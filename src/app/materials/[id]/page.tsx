"use client";

import * as React from "react";
import { notFound } from "next/navigation";
import { mockExpenses, mockMaterialDetails } from "@/lib/data";
import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { format } from "date-fns";

export default function MaterialDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const expense = mockExpenses.find((exp) => exp.id === params.id);
  const materialDetail = mockMaterialDetails.find(
    (detail) => detail.expenseId === params.id
  );

  if (!expense || expense.category !== "Materials") {
    notFound();
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={expense.description}
        description={`Details for material purchase on ${format(expense.date, "LLL dd, y")}`}
      />

      <Card>
        <CardHeader>
          <CardTitle>List of Detailed Materials</CardTitle>
          <CardDescription>
            A breakdown of the materials included in this purchase.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Material Name</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {materialDetail ? (
                materialDetail.details.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-right">
                      {item.quantity} {item.unit}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={2} className="text-center">
                    No detailed information available for this material purchase.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
