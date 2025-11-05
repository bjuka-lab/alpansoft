
import { Firestore, collection, doc, writeBatch } from "firebase/firestore";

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
    client: "City Power",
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

export async function seedDatabase(db: Firestore, userId: string) {
  const batch = writeBatch(db);

  // Set a document for the user to ensure the path exists for rules.
  // This is often a good practice.
  const userDocRef = doc(db, "users", userId);
  batch.set(userDocRef, { seeded: new Date() }, { merge: true });

  // Seed Incomes
  const incomesCol = collection(db, "users", userId, "incomes");
  incomes.forEach((income) => {
    const docRef = doc(incomesCol);
    batch.set(docRef, { ...income, id: docRef.id });
  });

  // Seed Expenses
  const expensesCol = collection(db, "users", userId, "expenses");
  expenses.forEach((expense) => {
    const docRef = doc(expensesCol);
    batch.set(docRef, { ...expense, id: docRef.id });
  });

  // Seed Employees
  const employeesCol = collection(db, "users", userId, "employees");
  employees.forEach((employee) => {
    const docRef = doc(employeesCol);
    batch.set(docRef, { ...employee, id: docRef.id });
  });

  // Seed Payment Alerts
  const alertsCol = collection(db, "users", userId, "paymentAlerts");
  paymentAlerts.forEach((alert) => {
    const docRef = doc(alertsCol);
    batch.set(docRef, { ...alert, id: docRef.id });
  });

  await batch.commit();
}
