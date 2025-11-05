
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CalendarIcon, Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import {
  setDocumentNonBlocking,
  deleteDocumentNonBlocking,
  useCollection,
  useFirebase,
  useMemoFirebase,
  useStorage,
} from "@/firebase";
import { collection, doc } from "firebase/firestore";

import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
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
import type { Document } from "@/lib/data";

const addIncomeSchema = z.object({
  date: z.date({
    required_error: "A date is required.",
  }),
  description: z.string().min(1, "Description is required."),
  client: z.string().min(1, "Client is required."),
  amount: z.coerce.number().positive("Amount must be positive."),
  category: z.enum(["Product Sales", "Service Fees", "Other"]),
  invoice: z.any().optional(),
});

type AddIncomeFormValues = z.infer<typeof addIncomeSchema>;
type Income = {
  id: string;
  date: any;
  description: string;
  client: string;
  amount: number;
  category: "Product Sales" | "Service Fees" | "Other";
  invoiceDocumentId?: string;
};

export default function IncomePage() {
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [isAlertOpen, setIsAlertOpen] = React.useState(false);
  const [incomeToDelete, setIncomeToDelete] = React.useState<Income | null>(
    null
  );
  const { toast } = useToast();
  const { firestore, user } = useFirebase();
  const { uploadFile, isUploading } = useStorage();

  const incomesRef = useMemoFirebase(
    () =>
      user ? collection(firestore, "users", user.uid, "incomes") : null,
    [firestore, user]
  );
  const { data: incomes, isLoading } = useCollection<Income>(incomesRef);

  const form = useForm<AddIncomeFormValues>({
    resolver: zodResolver(addIncomeSchema),
    defaultValues: {
      category: "Product Sales",
      description: "",
      client: "",
    },
  });

  async function onSubmit(data: AddIncomeFormValues) {
    if (!incomesRef || !user) return;

    const newIncomeRef = doc(incomesRef);
    const newIncomeId = newIncomeRef.id;
    let invoiceDocumentId: string | undefined = undefined;

    if (data.invoice && data.invoice.length > 0) {
      const file: File = data.invoice[0];
      try {
        const invoiceUrl = await uploadFile(
          file,
          `invoices/income/${user.uid}/${newIncomeId}`
        );

        const documentsRef = collection(firestore, "users", user.uid, "incomes", newIncomeId, "documents");
        const newDocRef = doc(documentsRef);
        invoiceDocumentId = newDocRef.id;

        const newDocument: Document = {
            id: invoiceDocumentId,
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            storageLocation: invoiceUrl,
            userId: user.uid,
        }

        setDocumentNonBlocking(newDocRef, newDocument, {});

      } catch (error) {
        console.error("File upload or document creation failed:", error);
        toast({
          title: "Upload Failed",
          description: "There was an error processing your invoice.",
          variant: "destructive",
        });
        return;
      }
    }

    const newIncome: Income = {
      id: newIncomeId,
      date: data.date,
      description: data.description,
      client: data.client,
      amount: data.amount,
      category: data.category,
      ...(invoiceDocumentId && { invoiceDocumentId }),
    };

    setDocumentNonBlocking(newIncomeRef, newIncome, {});

    toast({
      title: "Income Added",
      description: `Successfully recorded ${formatCurrency(data.amount)}.`,
    });
    setIsSheetOpen(false);
    form.reset();
  }

  const handleDeleteClick = (income: Income) => {
    setIncomeToDelete(income);
    setIsAlertOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!incomeToDelete || !user) return;
    const docRef = doc(
      firestore,
      "users",
      user.uid,
      "incomes",
      incomeToDelete.id
    );
    deleteDocumentNonBlocking(docRef);
    toast({
      title: "Income Deleted",
      description: `${incomeToDelete.description} has been removed.`,
    });
    setIsAlertOpen(false);
    setIncomeToDelete(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Income"
        description="Record and categorize all incoming funds."
        actions={
          <Button onClick={() => setIsSheetOpen(true)}>
            <Plus className="mr-2" />
            Add Income
          </Button>
        }
      />

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Amount</TableHead>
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
                (incomes || []).map((income) => (
                  <TableRow key={income.id}>
                    <TableCell>{income.date ? format(new Date(income.date.seconds * 1000), "LLL dd, y") : 'N/A'}</TableCell>
                    <TableCell className="font-medium">
                      {income.description}
                    </TableCell>
                    <TableCell>{income.client}</TableCell>
                    <TableCell>{income.category}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(income.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(income)}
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
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex h-full flex-col"
            >
              <SheetHeader>
                <SheetTitle>Add New Income</SheetTitle>
                <SheetDescription>
                  Enter the details of the new income received.
                </SheetDescription>
              </SheetHeader>
              <div className="flex-1 space-y-4 py-4">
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
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Sale of 500 units"
                          {...field}
                        />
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
                      <FormLabel>Client</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., ACME Corporation"
                          {...field}
                        />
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
                      <FormLabel>Amount</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Product Sales">
                            Product Sales
                          </SelectItem>
                          <SelectItem value="Service Fees">
                            Service Fees
                          </SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="invoice"
                  render={() => (
                    <FormItem>
                      <FormLabel>Attach Invoice (PDF)</FormLabel>
                      <FormControl>
                        <Input
                          type="file"
                          accept=".pdf"
                          {...form.register("invoice")}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <SheetFooter>
                <Button variant="outline" type="button" onClick={() => setIsSheetOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isUploading}>{isUploading ? 'Saving...' : 'Save Income'}</Button>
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
              This action cannot be undone. This will permanently delete the
              income entry for{" "}
              <span className="font-medium">
                {incomeToDelete?.description}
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
