import { defineStore } from "pinia";
import { ref } from "vue";
import type { Champagne } from "@/types";
import {
  fetchChampagnes,
  createChampagne,
  updateChampagne,
  deleteChampagne,
  recordStockMovement,
  type ChampagnePayload,
} from "@/services/stock.service";

export const useStockStore = defineStore("stock", () => {
  const items = ref<Champagne[]>([]);
  const loading = ref(false);

  const load = async () => {
    loading.value = true;
    try {
      items.value = await fetchChampagnes();
    } finally {
      loading.value = false;
    }
  };

  const create = async (payload: ChampagnePayload) => {
    const champagne = await createChampagne(payload);
    items.value.push(champagne);
    return champagne;
  };

  const update = async (id: number, payload: Partial<ChampagnePayload>) => {
    const updated = await updateChampagne(id, payload);
    items.value = items.value.map((item) => (item.id === id ? updated : item));
    return updated;
  };

  const remove = async (id: number) => {
    await deleteChampagne(id);
    items.value = items.value.filter((item) => item.id !== id);
  };

  const adjustStock = async (
    id: number,
    payload: { type: "IN" | "OUT"; quantity: number; reason?: string; reference?: string },
  ) => {
    const result = await recordStockMovement(id, payload);
    await load();
    return result;
  };

  return {
    items,
    loading,
    load,
    create,
    update,
    remove,
    adjustStock,
  };
});

