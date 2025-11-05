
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
  updateDocumentNonBlocking,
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
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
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

const addBillSchema = z.object({
  date: z.date({
    required_error: "A date is required.",
  }),
  description: z.string().min(1, "Description is required."),
  category: z.enum(["Bank", "Leasing"]),
  amount: z.coerce.number().positive("Value must be a positive number."),
  notes: z.string().optional(),
  attachment: z.any().optional(),
});

type AddBillFormValues = z.infer<typeof addBillSchema>;

type BankAndLeasingBill = {
  id: string;
  date: any;
  description: string;
  category: "Credit Installments" | "Leasing";
  amount: number;
  notes?: string;
  status: "Paid" | "Unpaid";
  attachmentUrl?: string;
};

export default function BankAndLeasingPage() {
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [isAlertOpen, setIsAlertOpen] = React.useState(false);
  const [billToDelete, setBillToDelete] = React.useState<BankAndLeasingBill | null>(null);
  const { toast } = useToast();
  const { firestore, user } = useFirebase();
  const { uploadFile, isUploading } = useStorage();

  const expensesRef = useMemoFirebase(
    () => (user ? collection(firestore, "users", user.uid, "expenses") : null),
    [firestore, user]
  );
  const { data: bills, isLoading } = useCollection<BankAndLeasingBill>(expensesRef);

  const form = useForm<AddBillFormValues>({
    resolver: zodResolver(addBillSchema),
    defaultValues: {
      description: "",
      category: "Bank",
      notes: "",
    },
  });

  async function onSubmit(data: AddBillFormValues) {
    if (!expensesRef || !user) return;

    const newDocRef = doc(expensesRef);
    const newDocId = newDocRef.id;
    let attachmentUrl = "";

    if (data.attachment && data.attachment.length > 0) {
      try {
        attachmentUrl = await uploadFile(
          data.attachment[0],
          `attachments/bank-and-leasing/${user.uid}/${newDocId}`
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

    const newBill: BankAndLeasingBill = {
      id: newDocId,
      date: data.date,
      description: data.description,
      amount: data.amount,
      notes: data.notes,
      category: data.category === 'Bank' ? 'Credit Installments' : 'Leasing',
      status: 'Unpaid',
      ...(attachmentUrl && { attachmentUrl }),
    };
    setDocumentNonBlocking(newDocRef, newBill, {});

    toast({
      title: "Entry Added",
      description: `Entry for ${formatCurrency(
        data.amount
      )} has been recorded.`,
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

  const handleStatusChange = (id: string, status: "Paid" | "Unpaid") => {
    if (!user) return;
    const docRef = doc(firestore, "users", user.uid, "expenses", id);
    updateDocumentNonBlocking(docRef, { status });
  };

  const handleDeleteClick = (bill: BankAndLeasingBill) => {
    setBillToDelete(bill);
    setIsAlertOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!billToDelete || !user) return;
    const docRef = doc(firestore, "users", user.uid, "expenses", billToDelete.id);
    deleteDocumentNonBlocking(docRef);
    toast({
      title: "Entry Deleted",
      description: `The entry "${billToDelete.description}" has been removed.`,
    });
    setIsAlertOpen(false);
    setBillToDelete(null);
  };

  const filteredBills = React.useMemo(
    () => (bills || []).filter((bill) => bill.category === "Credit Installments" || bill.category === 'Leasing'),
    [bills]
  );

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Bank and Leasing"
        description="Manage bank accounts and leasing agreements."
        actions={
          <Button onClick={() => setIsSheetOpen(true)}>
            <Plus className="mr-2" />
            Add New Entry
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
                <TableHead>Type</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-right">Value</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : (
                (filteredBills || []).map((bill) => (
                  <TableRow key={bill.id}>
                    <TableCell>{bill.date ? format(new Date(bill.date.seconds * 1000), "LLL dd, y") : 'N/A'}</TableCell>
                    <TableCell className="font-medium">
                      {bill.description}
                    </TableCell>
                    <TableCell>{bill.category === 'Credit Installments' ? 'Bank' : 'Leasing'}</TableCell>
                    <TableCell>{bill.notes}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(bill.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={bill.status === "Paid" ? "secondary" : "destructive"}
                      >
                        {bill.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(bill.id, "Paid")}
                        disabled={bill.status === "Paid"}
                      >
                        Paid
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(bill.id, "Unpaid")}
                        disabled={bill.status === "Unpaid"}
                      >
                        Unpaid
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(bill)}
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
                <SheetTitle>Add New Bank/Leasing Entry</SheetTitle>
                <SheetDescription>
                  Enter the details for the new entry.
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
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Monthly Loan Payment"
                          {...field}
                        />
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
                      <FormLabel>Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Bank">Bank</SelectItem>
                          <SelectItem value="Leasing">Leasing</SelectItem>
                        </SelectContent>
                      </Select>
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
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Add any relevant notes here..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="attachment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Attach Document (PDF)</FormLabel>
                      <FormControl>
                        <Input
                          type="file"
                          accept=".pdf"
                          {...form.register("attachment")}
                        />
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
                <Button type="submit" disabled={isUploading}>{isUploading ? "Saving..." : "Save Entry"}</Button>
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
              This action cannot be undone. This will permanently delete the entry for{" "}
              <span className="font-medium">
                {billToDelete?.description}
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
