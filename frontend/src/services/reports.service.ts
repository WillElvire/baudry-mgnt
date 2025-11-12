import apiClient from "./apiClient";
import type { OverviewReport } from "@/types";

export const fetchOverview = async (year?: number) => {
  const { data } = await apiClient.get<OverviewReport>("/reports/overview", {
    params: year ? { year } : undefined,
  });
  return data;
};

