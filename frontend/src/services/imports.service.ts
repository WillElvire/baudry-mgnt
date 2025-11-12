import apiClient from "./apiClient";
import type { ImportBatch } from "@/types";

export interface ImportBatchPayload {
  supplierId: number;
  invoiceRef?: string | null;
  importDate?: string;
  notes?: string | null;
  items: Array<{
    champagneId: number;
    quantity: number;
    unitCost: number;
  }>;
}

export const fetchImportBatches = async () => {
  const { data } = await apiClient.get<ImportBatch[]>("/imports");
  return data;
};

export const createImportBatch = async (payload: ImportBatchPayload) => {
  const { data } = await apiClient.post<ImportBatch>("/imports", payload);
  return data;
};

