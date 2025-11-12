import apiClient from "./apiClient";
import type { AuthResponse, LoginPayload, RegisterPayload } from "@/types";

export const login = async (payload: LoginPayload) => {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);
  return data;
};

export const register = async (payload: RegisterPayload) => {
  const { data } = await apiClient.post("/auth/register", payload);
  return data;
};

