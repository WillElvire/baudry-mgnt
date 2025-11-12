export type UserRole = "ADMIN" | "EMPLOYEE";

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
}

export interface Supplier {
  id: number;
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Client {
  id: number;
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Champagne {
  id: number;
  name: string;
  vintage?: number | null;
  description?: string | null;
  quantity: number;
  unitPrice: number | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ImportItem {
  id: number;
  champagneId: number;
  quantity: number;
  unitCost: number | string;
  champagne?: Champagne;
}

export interface ImportBatch {
  id: number;
  supplier?: Supplier | null;
  supplierId?: number | null;
  invoiceRef?: string | null;
  importDate: string;
  totalCost: number | string;
  notes?: string | null;
  items: ImportItem[];
}

export interface SaleItem {
  id: number;
  champagneId: number;
  quantity: number;
  unitPrice: number | string;
  unitCost: number | string;
  champagne: Champagne;
}

export interface Sale {
  id: number;
  clientId?: number | null;
  clientName: string;
  clientEmail?: string | null;
  clientPhone?: string | null;
  client?: Client | null;
  totalAmount: number | string;
  totalCost: number | string;
  notes?: string | null;
  date: string;
  items: SaleItem[];
}

export interface SupplierPayload {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  notes?: string | null;
}

export interface ClientPayload {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  notes?: string | null;
}

export interface StockMovementSummary {
  id: number;
  champagne: string;
  vintage?: number | null;
  type: "IN" | "OUT";
  quantity: number;
  reason?: string | null;
  createdAt: string;
}

export interface MonthlyReport {
  month: number;
  totalAmount: number;
  totalCost: number;
  margin: number;
}

export interface StockSummary {
  id: number;
  name: string;
  vintage?: number | null;
  quantity: number;
  unitPrice: number;
  stockValue: number;
}

export interface OverviewReport {
  year: number;
  monthly: MonthlyReport[];
  stockSummary: StockSummary[];
  totalStockValue: number;
  recentMovements: StockMovementSummary[];
}

