'use server';

import { getFirestore } from 'firebase-admin/firestore';
import { getAuthenticatedUser } from '@/app/auth/actions';
import { revalidatePath } from 'next/cache';

const incomes = [
  {
    date: new Date("2024-07-15"),
    description: "Sale of 500 units of Product A",
    amount: 15000,
    category: "Product Sales",
    client: "Client A",
  },
  {
    date: new Date("2024-07-22"),
    description: "Service contract with Client X",
    amount: 7500,
    category: "Service Fees",
    client: "Client X",
  },
];

const expenses = [
  {
    date: new Date("2024-07-01"),
    description: "Steel supply for Project Titan",
    amount: 4500,
    category: "Materials",
    client: "Global Steel Corp",
    status: "Paid",
  },
  {
    date: new Date("2024-07-05"),
    description: "Monthly electricity bill",
    amount: 850,
    category: "Energy",
    status: "Paid",
  },
  {
    date: new Date("2024-07-20"),
    description: "Q2 VAT Payment",
    amount: 3200,
    category: "Taxes",
    status: "Unpaid",
  },
  {
    date: new Date("2024-07-25"),
    description: "Leasing for CNC Machine",
    amount: 2500,
    category: "Leasing",
    status: "Unpaid",
  },
  {
    date: new Date("2024-07-28"),
    description: "Credit installment for bank loan",
    amount: 1800,
    category: "Credit Installments",
    status: "Paid",
  },
];

const employees = [
  {
    firstName: "John",
    lastName: "Doe",
    position: "Senior Machinist",
    netSalary: 4200,
    tax: 950,
  },
  {
    firstName: "Jane",
    lastName: "Smith",
    position: "Accountant",
    netSalary: 3800,
    tax: 800,
  },
];

const paymentAlerts = [
  {
    description: "Urgent: Supplier invoice #8A45 due",
    dueDate: new Date("2024-07-10"),
    amount: 2100,
    isOverdue: true,
  },
  {
    description: "Upcoming: Corporate tax payment",
    dueDate: new Date("2024-08-30"),
    amount: 5500,
    isOverdue: false,
  },
];

export async function seedDatabaseAction(prevState: any, formData: FormData) {
  const userId = await getAuthenticatedUser();

  if (!userId) {
    return { message: "Error: You must be logged in to seed the database." };
  }

  const db = getFirestore();
  const batch = db.batch();

  // Seed Incomes
  const incomesCol = db.collection("users").doc(userId).collection("incomes");
  incomes.forEach((income) => {
    const docRef = incomesCol.doc();
    batch.set(docRef, { ...income, id: docRef.id, userId });
  });

  // Seed Expenses
  const expensesCol = db.collection("users").doc(userId).collection("expenses");
  expenses.forEach((expense) => {
    const docRef = expensesCol.doc();
    batch.set(docRef, { ...expense, id: docRef.id, userId });
  });

  // Seed Employees
  const employeesCol = db.collection("users").doc(userId).collection("employees");
  employees.forEach((employee) => {
    const docRef = employeesCol.doc();
    batch.set(docRef, { ...employee, id: docRef.id, userId });
  });

  // Seed Payment Alerts
  const alertsCol = db.collection("users").doc(userId).collection("paymentAlerts");
  paymentAlerts.forEach((alert) => {
    const docRef = alertsCol.doc();
    batch.set(docRef, { ...alert, id: docRef.id, userId });
  });

  try {
    await batch.commit();
    revalidatePath('/'); // Revalidate the dashboard page to show new data
    return { message: "Success: Sample data has been added to your database." };
  } catch (error) {
    console.error("Error seeding database with server action:", error);
    return { message: "Error: Failed to seed the database." };
  }
}
