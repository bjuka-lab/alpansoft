
export type Income = {
  id: string;
  date: Date;
  description: string;
  client: string;
  amount: number;
  category: "Product Sales" | "Service Fees" | "Other";
  invoiceDocumentId?: string;
};

export type Expense = {
  id:string;
  date: Date;
  description: string;
  amount: number;
  category: "Materials" | "Salaries" | "Energy" | "Taxes" | "Credit Installments" | "Leasing" | "Other";
  client?: string;
  project?: string;
  status?: "Paid" | "Unpaid";
  attachmentUrl?: string;
};

export type Document = {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  storageLocation: string;
  userId: string;
}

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
  firstName: string;
  lastName: string;
  position: string;
  netSalary: number;
  tax: number;
};

export type PaymentAlert = {
  id: string;
  description: string;
  dueDate: Date;
  amount: number;
  isOverdue: boolean;
};

export const mockExpenseChartData = [
    { category: "Materials", total: 3700 },
    { category: "Salaries", total: 15800 },
    { category: "Energy", total: 350 },
    { category: "Taxes", total: 1800 },
    { category: "Credit", total: 1200 },
    { category: "Other", total: 0 },
];

    