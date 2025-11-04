
"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CalendarIcon, Plus, Trash2 } from "lucide-react";
import {
  setDocumentNonBlocking,
  deleteDocumentNonBlocking,
  updateDocumentNonBlocking,
  useCollection,
  useFirebase,
  useMemoFirebase,
  useStorage,
} from "@/firebase";
import { collection, doc } from "firebase/firestore";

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
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const addMaterialBillSchema = z.object({
  date: z.date({
    required_error: "A date is required.",
  }),
  description: z.string().min(1, "Supplier is required."),
  amount: z.coerce.number().positive("Value must be a positive number."),
  client: z.string().min(1, "Destinatary is required."),
  attachment: z.any().optional(),
});

type AddMaterialBillFormValues = z.infer<typeof addMaterialBillSchema>;

type Expense = {
  id: string;
  date: any;
  description: string;
  amount: number;
  category: string;
  client?: string;
  status?: "Paid" | "Unpaid";
  attachmentUrl?: string;
};

export default function MaterialsPage() {
  const router = useRouter();
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const { toast } = useToast();
  const { firestore, user } = useFirebase();
  const { uploadFile, isUploading } = useStorage();

  const expensesRef = useMemoFirebase(
    () =>
      user ? collection(firestore, "users", user.uid, "expenses") : null,
    [firestore, user]
  );
  const { data: materialExpenses, isLoading } = useCollection<Expense>(expensesRef);

  const [isAlertOpen, setIsAlertOpen] = React.useState(false);
  const [expenseToDelete, setExpenseToDelete] = React.useState<Expense | null>(null);

  const form = useForm<AddMaterialBillFormValues>({
    resolver: zodResolver(addMaterialBillSchema),
  });

  async function onSubmit(data: AddMaterialBillFormValues) {
    if (!expensesRef || !user) return;

    const newDocRef = doc(expensesRef);
    let attachmentUrl = "";

    if (data.attachment && data.attachment.length > 0) {
      try {
        attachmentUrl = await uploadFile(
          data.attachment[0],
          `attachments/materials/${user.uid}/${newDocRef.id}`
        );
      } catch (error) {
        toast({
          title: "Upload Failed",
          description: "There was an error uploading your attachment.",
          variant: "destructive",
        });
        return;
      }
    }

    const newMaterialBill: Expense = {
      id: newDocRef.id,
      date: data.date,
      description: data.description,
      amount: data.amount,
      category: "Materials",
      client: data.client,
      status: "Unpaid",
      ...(attachmentUrl && { attachmentUrl }),
    };
    setDocumentNonBlocking(newDocRef, newMaterialBill, {});
    toast({
      title: "Material Bill Added",
      description: `Bill from ${data.description} for ${formatCurrency(data.amount)} has been recorded.`,
    });
    setIsSheetOpen(false);
    form.reset();
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const handleRowClick = (expenseId: string) => {
    router.push(`/materials/${expenseId}`);
  };

  const handleStatusChange = (id: string, status: "Paid" | "Unpaid") => {
    if (!user) return;
    const docRef = doc(firestore, "users", user.uid, "expenses", id);
    updateDocumentNonBlocking(docRef, { status });
  };

  const handleDeleteClick = (expense: Expense) => {
    setExpenseToDelete(expense);
    setIsAlertOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!expenseToDelete || !user) return;
    const docRef = doc(firestore, "users", user.uid, "expenses", expenseToDelete.id);
    deleteDocumentNonBlocking(docRef);
    toast({
      title: "Material Bill Deleted",
      description: `The bill from ${expenseToDelete.description} has been removed.`,
    });
    setIsAlertOpen(false);
    setExpenseToDelete(null);
  };

  const filteredExpenses = React.useMemo(
    () => (materialExpenses || []).filter((expense) => expense.category === "Materials"),
    [materialExpenses]
  );

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Materials"
        description="Manage material inventory and purchasing."
        actions={
          <Button onClick={() => setIsSheetOpen(true)}>
            <Plus className="mr-2" />
            New Material Bill
          </Button>
        }
      />
      
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Destinatary</TableHead>
                <TableHead className="text-right">Value</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : (
                (filteredExpenses || []).map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell
                      onClick={() => handleRowClick(expense.id)}
                      className="cursor-pointer"
                    >
                      {expense.date ? format(new Date(expense.date.seconds * 1000), "LLL dd, y") : 'N/A'}
                    </TableCell>
                    <TableCell
                      onClick={() => handleRowClick(expense.id)}
                      className="font-medium cursor-pointer"
                    >
                      {expense.description}
                    </TableCell>
                    <TableCell
                      onClick={() => handleRowClick(expense.id)}
                      className="cursor-pointer"
                    >
                      {expense.client || "-"}
                    </TableCell>
                    <TableCell
                      onClick={() => handleRowClick(expense.id)}
                      className="text-right cursor-pointer"
                    >
                      {formatCurrency(expense.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={expense.status === "Paid" ? "secondary" : "destructive"}
                      >
                        {expense.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusChange(expense.id, "Paid")}
                        }
                        disabled={expense.status === "Paid"}
                      >
                        Paid
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStatusChange(expense.id, "Unpaid")}
                        }
                        disabled={expense.status === "Unpaid"}
                      >
                        Unpaid
                      </Button>
                       <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteClick(expense)}
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="sm:max-w-lg">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex h-full flex-col">
              <SheetHeader>
                <SheetTitle>Add New Material Bill</SheetTitle>
                <SheetDescription>
                  Enter the details for the new material bill.
                </SheetDescription>
              </SheetHeader>
              <div className="flex-1 space-y-4 py-4 overflow-y-auto pr-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Supplier</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Global Materials Inc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Value</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="client"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Destinatary</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Main Warehouse" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="attachment"
                  render={() => (
                    <FormItem>
                      <FormLabel>Attach Document (PDF)</FormLabel>
                      <FormControl>
                        <Input type="file" accept=".pdf" {...form.register("attachment")} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <SheetFooter className="pt-4">
                <Button variant="outline" type="button" onClick={() => setIsSheetOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isUploading}>{isUploading ? 'Saving...' : 'Save Bill'}</Button>
              </SheetFooter>
            </form>
          </Form>
        </SheetContent>
      </Sheet>

      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the bill from{" "}
              <span className="font-medium">
                {expenseToDelete?.description}
              </span>
              .
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className={cn(buttonVariants({ variant: "destructive" }))}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
