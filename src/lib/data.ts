export type Income = {
  id: string;
  date: Date;
  description: string;
  amount: number;
  category: "Product Sales" | "Service Fees" | "Other";
};

export type Expense = {
  id:string;
  date: Date;
  description: string;
  amount: number;
  category: "Materials" | "Salaries" | "Energy" | "Taxes" | "Credit Installments" | "Other";
  client?: string;
  project?: string;
};

export type DetailedMaterial = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
};

export type MaterialDetail = {
  expenseId: string;
  details: DetailedMaterial[];
};

export type Employee = {
  id: string;
  name: string;
  position: string;
  email: string;
  phone: string;
  hireDate: Date;
  salary: number;
};

export type PaymentAlert = {
  id: string;
  title: string;
  dueDate: Date;
  amount: number;
  status: "Overdue" | "Upcoming";
};

export const mockIncome: Income[] = [
  { id: "inc1", date: new Date("2024-07-15"), description: "Sale of 100 widgets", amount: 5000, category: "Product Sales" },
  { id: "inc2", date: new Date("2024-07-18"), description: "Consulting services", amount: 2500, category: "Service Fees" },
  { id: "inc3", date: new Date("2024-06-20"), description: "Sale of 50 widgets", amount: 2500, category: "Product Sales" },
  { id: "inc4", date: new Date("2024-06-25"), description: "Asset sale", amount: 1200, category: "Other" },
];

export const mockExpenses: Expense[] = [
  { id: "exp1", date: new Date("2024-07-01"), description: "Raw materials for Q3", amount: 1500, category: "Materials", client: "Client A", project: "Project X" },
  { id: "exp2", date: new Date("2024-07-05"), description: "Electricity bill", amount: 350, category: "Energy" },
  { id: "exp3", date: new Date("2024-07-10"), description: "July salaries", amount: 8000, category: "Salaries" },
  { id: "exp4", date: new Date("2024-07-20"), description: "Q2 VAT", amount: 1800, category: "Taxes" },
  { id: "exp5", date: new Date("2024-07-25"), description: "Bank loan installment", amount: 1200, category: "Credit Installments" },
  { id: "exp6", date: new Date("2024-06-01"), description: "Steel supply", amount: 2200, category: "Materials", client: "Client B", project: "Project Y" },
  { id: "exp7", date: new Date("2024-06-05"), description: "June salaries", amount: 7800, category: "Salaries" },
];

export const mockMaterialDetails: MaterialDetail[] = [
  {
    expenseId: "exp1",
    details: [
      { id: "mat-det1", name: "Steel Beams", quantity: 10, unit: "pieces" },
      { id: "mat-det2", name: "Aluminum Sheets", quantity: 50, unit: "kg" },
      { id: "mat-det3", name: "Copper Wiring", quantity: 100, unit: "meters" },
    ],
  },
  {
    expenseId: "exp6",
    details: [
      { id: "mat-det4", name: "Grade 5 Steel Plates", quantity: 20, unit: "pieces" },
      { id: "mat-det5", name: "Steel Rods", quantity: 200, unit: "kg" },
    ],
  },
];


export const mockEmployees: Employee[] = [
    { id: 'emp1', name: 'John Doe', position: 'Machinist', email: 'john.d@example.com', phone: '123-456-7890', hireDate: new Date('2022-01-15'), salary: 4000 },
    { id: 'emp2', name: 'Jane Smith', position: 'Accountant', email: 'jane.s@example.com', phone: '123-456-7891', hireDate: new Date('2021-03-20'), salary: 4500 },
    { id: 'emp3', name: 'Peter Jones', position: 'Supervisor', email: 'peter.j@example.com', phone: '123-456-7892', hireDate: new Date('2020-08-10'), salary: 5500 },
];

export const mockPaymentAlerts: PaymentAlert[] = [
  { id: "alert1", title: "Corporate Tax Filing", dueDate: new Date("2024-07-31"), amount: 4500, status: "Upcoming" },
  { id: "alert2", title: "Supplier Invoice #5822", dueDate: new Date("2024-07-10"), amount: 850, status: "Overdue" },
  { id: "alert3", title: "Equipment Lease", dueDate: new Date("2024-08-01"), amount: 600, status: "Upcoming" },
];

export const mockExpenseChartData = [
    { category: "Materials", total: 3700 },
    { category: "Salaries", total: 15800 },
    { category: "Energy", total: 350 },
    { category: "Taxes", total: 1800 },
    { category: "Credit", total: 1200 },
    { category: "Other", total: 0 },
];
