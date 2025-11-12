import apiClient from "./apiClient";
import type { Sale } from "@/types";

export interface SalePayload {
  clientId?: number;
  clientName?: string;
  clientEmail?: string | null;
  clientPhone?: string | null;
  date?: string;
  notes?: string | null;
  items: Array<{
    champagneId: number;
    quantity: number;
    unitPrice: number;
    unitCost?: number;
  }>;
}

export interface SaleFilters {
  from?: string;
  to?: string;
}

export const fetchSales = async (filters: SaleFilters = {}) => {
  const { data } = await apiClient.get<Sale[]>("/sales", { params: filters });
  return data;
};

export const createSale = async (payload: SalePayload) => {
  const { data } = await apiClient.post<Sale>("/sales", payload);
  return data;
};

export const downloadInvoice = async (id: number) => {
  const response = await apiClient.get(`/sales/${id}/invoice`, {
    responseType: "blob",
  });
  return response.data;
};

export const downloadSalesCsv = async (filters: SaleFilters = {}) => {
  const response = await apiClient.get("/sales/export/csv", {
    params: filters,
    responseType: "blob",
  });
  return response.data;
};

