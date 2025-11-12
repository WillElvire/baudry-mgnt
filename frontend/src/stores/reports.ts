import { defineStore } from "pinia";
import { ref } from "vue";
import { fetchOverview } from "@/services/reports.service";
import type { OverviewReport } from "@/types";

export const useReportStore = defineStore("reports", () => {
  const overview = ref<OverviewReport | null>(null);
  const loading = ref(false);

  const load = async (year?: number) => {
    loading.value = true;
    try {
      overview.value = await fetchOverview(year);
    } finally {
      loading.value = false;
    }
  };

  return {
    overview,
    loading,
    load,
  };
});

