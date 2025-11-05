
"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import { useActionState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CalendarIcon, Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import {
  deleteDocumentNonBlocking,
  useCollection,
  useFirebase,
  useMemoFirebase,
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
import { Label } from "@/components/ui/label";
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
import { addIncome } from "./actions";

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

const initialState = {
  message: "",
  errors: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving..." : "Save Income"}
    </Button>
  );
}

export default function IncomePage() {
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [isAlertOpen, setIsAlertOpen] = React.useState(false);
  const [incomeToDelete, setIncomeToDelete] = React.useState<Income | null>(
    null
  );
  const { toast } = useToast();
  const { firestore, user } = useFirebase();
  const [formState, formAction] = useActionState(addIncome, initialState);

  const formRef = React.useRef<HTMLFormElement>(null);

  const incomesRef = useMemoFirebase(
    () =>
      user ? collection(firestore, "users", user.uid, "incomes") : null,
    [firestore, user]
  );
  const { data: incomes, isLoading } = useCollection<Income>(incomesRef);

  // This form is only for client-side validation and managing complex inputs
  const form = useForm<AddIncomeFormValues>({
    resolver: zodResolver(addIncomeSchema),
    defaultValues: {
      category: "Product Sales",
      description: "",
      client: "",
    },
  });

  React.useEffect(() => {
    if (formState.message) {
      if (formState.errors) {
        toast({
          title: "Error",
          description: formState.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: formState.message,
        });
        setIsSheetOpen(false);
        form.reset();
        formRef.current?.reset();
      }
    }
  }, [formState, toast, form]);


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
            <form ref={formRef} action={formAction} className="flex h-full flex-col">
              <SheetHeader>
                <SheetTitle>Add New Income</SheetTitle>
                <SheetDescription>
                  Enter the details of the new income received.
                </SheetDescription>
              </SheetHeader>
              <div className="flex-1 space-y-4 py-4 overflow-y-auto pr-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      {/* Hidden input to pass date to server action */}
                      <input type="hidden" name="date" value={field.value?.toISOString()} />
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

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    name="description"
                    placeholder="e.g., Sale of 500 units"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="client">Client</Label>
                  <Input
                    id="client"
                    name="client"
                    placeholder="e.g., ACME Corporation"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    placeholder="0.00"
                    required
                  />
                </div>

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        name="category"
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

                <div className="space-y-2">
                  <Label htmlFor="invoice">Attach Invoice (PDF)</Label>
                  <Input
                    id="invoice"
                    name="invoice"
                    type="file"
                    accept=".pdf"
                  />
                </div>
              </div>

              <SheetFooter>
                <Button variant="outline" type="button" onClick={() => setIsSheetOpen(false)}>
                  Cancel
                </Button>
                <SubmitButton />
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
