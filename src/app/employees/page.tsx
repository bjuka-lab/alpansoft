
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Plus, Trash2 } from "lucide-react";
import {
  setDocumentNonBlocking,
  deleteDocumentNonBlocking,
  useCollection,
  useFirebase,
  useMemoFirebase,
} from "@/firebase";
import { collection, doc } from "firebase/firestore";

import { Button, buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  TableFooter,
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
import { cn } from "@/lib/utils";

const addEmployeeSchema = z.object({
  firstName: z.string().min(1, "Name is required."),
  lastName: z.string().min(1, "Surname is required."),
  position: z.string().min(1, "Position is required."),
  netSalary: z.coerce.number().positive("Net salary must be positive."),
  tax: z.coerce.number().positive("Tax must be a positive number."),
});

type AddEmployeeFormValues = z.infer<typeof addEmployeeSchema>;

type Employee = {
  id: string;
  firstName: string;
  lastName: string;
  position: string;
  netSalary: number;
  tax: number;
};

export default function EmployeesPage() {
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [isAlertOpen, setIsAlertOpen] = React.useState(false);
  const [employeeToDelete, setEmployeeToDelete] = React.useState<Employee | null>(null);
  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  const employeesRef = useMemoFirebase(
    () => (user ? collection(firestore, "users", user.uid, "employees") : null),
    [firestore, user]
  );
  const { data: employees, isLoading } = useCollection<Employee>(employeesRef);

  const form = useForm<AddEmployeeFormValues>({
    resolver: zodResolver(addEmployeeSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      position: "",
    },
  });

  function onSubmit(data: AddEmployeeFormValues) {
    if (!employeesRef) return;
    const newDocRef = doc(employeesRef);
    const newEmployee: Employee = {
      id: newDocRef.id,
      ...data,
    };

    setDocumentNonBlocking(newDocRef, newEmployee, {});
    toast({
      title: "Employee Added",
      description: `${data.firstName} ${data.lastName} has been added.`,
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

  const handleDeleteClick = (employee: Employee) => {
    setEmployeeToDelete(employee);
    setIsAlertOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!employeeToDelete || !user) return;
    const docRef = doc(firestore, "users", user.uid, "employees", employeeToDelete.id);
    deleteDocumentNonBlocking(docRef);
    toast({
      title: "Employee Deleted",
      description: `${employeeToDelete.firstName} ${employeeToDelete.lastName} has been removed.`,
    });
    setIsAlertOpen(false);
    setEmployeeToDelete(null);
  };

  const totalMonthlyCost = (employees || []).reduce(
    (total, employee) => total + employee.netSalary + employee.tax,
    0
  );

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Employees"
        description="Manage employee data and salary payments."
        actions={
          <Button onClick={() => setIsSheetOpen(true)}>
            <Plus className="mr-2" />
            Add Employee
          </Button>
        }
      />
      
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Surname</TableHead>
                <TableHead>Position</TableHead>
                <TableHead className="text-right">Salary Net</TableHead>
                <TableHead className="text-right">Tax</TableHead>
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
                (employees || []).map((employee) => (
                  <TableRow key={employee.id}>
                    <TableCell className="font-medium">{employee.firstName}</TableCell>
                    <TableCell>{employee.lastName}</TableCell>
                    <TableCell>{employee.position}</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(employee.netSalary)}
                    </TableCell>
                     <TableCell className="text-right">
                      {formatCurrency(employee.tax)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(employee)}
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={4} className="text-right font-bold">Total Monthly Cost</TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(totalMonthlyCost)}</TableCell>
                <TableCell />
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="sm:max-w-lg">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex h-full flex-col">
              <SheetHeader>
                <SheetTitle>Add New Employee</SheetTitle>
                <SheetDescription>
                  Enter the details for the new employee.
                </SheetDescription>
              </SheetHeader>
              <div className="flex-1 space-y-4 py-4 overflow-y-auto pr-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., John" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Surname</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="position"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Position</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Machinist" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="netSalary"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Net Salary</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="tax"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tax</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="0.00" {...field} />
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
                <Button type="submit">Save Employee</Button>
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
              This action cannot be undone. This will permanently delete the employee{" "}
              <span className="font-medium">
                {employeeToDelete?.firstName} {employeeToDelete?.lastName}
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

    