import apiClient from "./apiClient";
import type { Supplier, SupplierPayload } from "@/types";

export const fetchSuppliers = async () => {
  const { data } = await apiClient.get<Supplier[]>("/suppliers");
  return data;
};

export const createSupplier = async (payload: SupplierPayload) => {
  const { data } = await apiClient.post<Supplier>("/suppliers", payload);
  return data;
};

export const updateSupplier = async (id: number, payload: Partial<SupplierPayload>) => {
  const { data } = await apiClient.put<Supplier>(`/suppliers/${id}`, payload);
  return data;
};

export const deleteSupplier = async (id: number) => {
  await apiClient.delete(`/suppliers/${id}`);
};

