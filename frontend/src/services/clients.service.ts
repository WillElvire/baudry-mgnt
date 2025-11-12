import apiClient from "./apiClient";
import type { Client, ClientPayload } from "@/types";

export const fetchClients = async () => {
  const { data } = await apiClient.get<Client[]>("/clients");
  return data;
};

export const createClient = async (payload: ClientPayload) => {
  const { data } = await apiClient.post<Client>("/clients", payload);
  return data;
};

export const updateClient = async (id: number, payload: Partial<ClientPayload>) => {
  const { data } = await apiClient.put<Client>(`/clients/${id}`, payload);
  return data;
};

export const deleteClient = async (id: number) => {
  await apiClient.delete(`/clients/${id}`);
};

