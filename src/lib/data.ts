
export type Income = {
  id: string;
  date: Date;
  description: string;
  amount: number;
  category: "Product Sales" | "Service Fees" | "Other";
  invoiceDocumentId?: string;
};

export type Expense = {
  id:string;
  date: Date;
  description: string;
  amount: number;
  category: "Materials" | "Salaries" | "Energy" | "Taxes" | "Credit Installments" | "Other";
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
  name: string;
  surname: string;
  position: string;
  netSalary: number;
  tax: number;
};

export type PaymentAlert = {
  id: string;
  title: string;
  dueDate: Date;
  amount: number;
  status: "Overdue" | "Upcoming";
};

export type EnergyBill = {
  id: string;
  supplier: string;
  description: string;
  date: Date;
  value: number;
  destinatary: string;
  status?: "Paid" | "Unpaid";
};

export type TaxBill = {
  id: string;
  date: Date;
  directory: string;
  value: number;
  notes?: string;
  status?: "Paid" | "Unpaid";
};

export type BankAndLeasingBill = {
  id: string;
  date: Date;
  description: string;
  type: "Bank" | "Leasing";
  value: number;
  notes?: string;
  status?: "Paid" | "Unpaid";
};

export const mockIncome: Income[] = [
  { id: "inc1", date: new Date("2024-07-15"), description: "Sale of 100 widgets", amount: 5000, category: "Product Sales" },
  { id: "inc2", date: new Date("2024-07-18"), description: "Consulting services", amount: 2500, category: "Service Fees" },
  { id: "inc3", date: new Date("2024-06-20"), description: "Sale of 50 widgets", amount: 2500, category: "Product Sales" },
  { id: "inc4", date: new Date("2024-06-25"), description: "Asset sale", amount: 1200, category: "Other" },
];

export const mockExpenses: Expense[] = [
  { id: "exp1", date: new Date("2024-07-01"), description: "Raw materials for Q3", amount: 1500, category: "Materials", client: "Client A", project: "Project X", status: "Paid" },
  { id: "exp2", date: new Date("2024-07-05"), description: "Electricity bill", amount: 350, category: "Energy", status: "Paid" },
  { id: "exp3", date: new Date("2024-07-10"), description: "July salaries", amount: 8000, category: "Salaries", status: "Paid" },
  { id: "exp4", date: new Date("2024-07-20"), description: "Q2 VAT", amount: 1800, category: "Taxes", status: "Unpaid" },
  { id: "exp5", date: new Date("2024-07-25"), description: "Bank loan installment", amount: 1200, category: "Credit Installments", status: "Upcoming" },
  { id: "exp6", date: new Date("2024-06-01"), description: "Steel supply", amount: 2200, category: "Materials", client: "Client B", project: "Project Y", status: "Unpaid" },
  { id: "exp7", date: new Date("2024-06-05"), description: "June salaries", amount: 7800, category: "Salaries", status: "Paid" },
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
    { id: 'emp1', name: 'John', surname: 'Doe', position: 'Machinist', netSalary: 4000, tax: 800 },
    { id: 'emp2', name: 'Jane', surname: 'Smith', position: 'Accountant', netSalary: 4500, tax: 900 },
    { id: 'emp3', name: 'Peter', surname: 'Jones', position: 'Supervisor', netSalary: 5500, tax: 1100 },
];

export const mockPaymentAlerts: PaymentAlert[] = [
  { id: "alert1", title: "Corporate Tax Filing", dueDate: new Date("2024-07-31"), amount: 4500, status: "Upcoming" },
  { id: "alert2", title: "Supplier Invoice #5822", dueDate: new Date("2024-07-10"), amount: 850, status: "Overdue" },
  { id: "alert3", title: "Equipment Lease", dueDate: new Date("2024-08-01"), amount: 600, status: "Upcoming" },
];

export const mockEnergyBills: EnergyBill[] = [
  { id: "eng1", supplier: "City Electric", description: "Monthly electricity bill for the main office.", date: new Date("2024-07-05"), value: 280, destinatary: "Main Office", status: "Paid" },
  { id: "eng2", supplier: "City Electric", description: "Monthly electricity bill for the workshop.", date: new Date("2024-07-05"), value: 750, destinatary: "Workshop", status: "Unpaid" },
  { id: "eng3", supplier: "National Gas", description: "Monthly gas bill for the main office.", date: new Date("2024-07-08"), value: 120, destinatary: "Main Office", status: "Paid" },
];

export const mockTaxBills: TaxBill[] = [
  { id: "tax1", date: new Date("2024-07-20"), directory: "Q2 VAT", value: 1800, notes: "VAT payment for the second quarter.", status: "Unpaid" },
  { id: "tax2", date: new Date("2024-07-31"), directory: "Corporate Income Tax", value: 4500, notes: "Advance payment for corporate tax.", status: "Paid" },
];

export const mockBankAndLeasingBills: BankAndLeasingBill[] = [
  { id: "bnl1", date: new Date("2024-07-25"), description: "Bank loan installment", type: "Bank", value: 1200, notes: "Monthly payment for loan #12345", status: "Paid" },
  { id: "bnl2", date: new Date("2024-08-01"), description: "Equipment lease payment", type: "Leasing", value: 600, notes: "Lease for heavy machinery", status: "Unpaid" },
];

export const mockExpenseChartData = [
    { category: "Materials", total: 3700 },
    { category: "Salaries", total: 15800 },
    { category: "Energy", total: 350 },
    { category: "Taxes", total: 1800 },
    { category: "Credit", total: 1200 },
    { category: "Other", total: 0 },
];

    