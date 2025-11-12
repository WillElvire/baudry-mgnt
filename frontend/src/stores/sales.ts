import { defineStore } from "pinia";
import { ref } from "vue";
import type { Sale } from "@/types";
import {
  fetchSales,
  createSale,
  downloadInvoice,
  downloadSalesCsv,
  type SaleFilters,
  type SalePayload,
} from "@/services/sales.service";

export const useSalesStore = defineStore("sales", () => {
  const sales = ref<Sale[]>([]);
  const loading = ref(false);

  const load = async (filters: SaleFilters = {}) => {
    loading.value = true;
    try {
      sales.value = await fetchSales(filters);
    } finally {
      loading.value = false;
    }
  };

  const create = async (payload: SalePayload) => {
    const sale = await createSale(payload);
    sales.value = [sale, ...sales.value];
    return sale;
  };

  const getInvoice = async (id: number) => {
    return downloadInvoice(id);
  };

  const getSalesCsv = async (filters: SaleFilters = {}) => {
    return downloadSalesCsv(filters);
  };

  return {
    sales,
    loading,
    load,
    create,
    getInvoice,
    getSalesCsv,
  };
});

