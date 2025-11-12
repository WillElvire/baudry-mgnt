import apiClient from "./apiClient";
import type { Champagne } from "@/types";

export interface ChampagnePayload {
  name: string;
  vintage?: number | null;
  description?: string | null;
  quantity?: number;
  unitPrice: number;
}

export const fetchChampagnes = async () => {
  const { data } = await apiClient.get<Champagne[]>("/stock");
  return data;
};

export const createChampagne = async (payload: ChampagnePayload) => {
  const { data } = await apiClient.post<Champagne>("/stock", payload);
  return data;
};

export const updateChampagne = async (id: number, payload: Partial<ChampagnePayload>) => {
  const { data } = await apiClient.put<Champagne>(`/stock/${id}`, payload);
  return data;
};

export const deleteChampagne = async (id: number) => {
  await apiClient.delete(`/stock/${id}`);
};

export const recordStockMovement = async (
  id: number,
  payload: { type: "IN" | "OUT"; quantity: number; reason?: string; reference?: string },
) => {
  const { data } = await apiClient.post(`/stock/${id}/movements`, payload);
  return data;
};

