import { defineStore } from "pinia";
import { ref } from "vue";
import type { Supplier, SupplierPayload } from "@/types";
import {
  fetchSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "@/services/suppliers.service";

export const useSupplierStore = defineStore("suppliers", () => {
  const suppliers = ref<Supplier[]>([]);
  const loading = ref(false);

  const load = async () => {
    loading.value = true;
    try {
      const data = await fetchSuppliers();
      suppliers.value = data.sort((a, b) => a.name.localeCompare(b.name));
    } finally {
      loading.value = false;
    }
  };

  const create = async (payload: SupplierPayload) => {
    const supplier = await createSupplier(payload);
    suppliers.value = [...suppliers.value, supplier].sort((a, b) => a.name.localeCompare(b.name));
    return supplier;
  };

  const update = async (id: number, payload: Partial<SupplierPayload>) => {
    const supplier = await updateSupplier(id, payload);
    suppliers.value = suppliers.value
      .map((item) => (item.id === id ? supplier : item))
      .sort((a, b) => a.name.localeCompare(b.name));
    return supplier;
  };

  const remove = async (id: number) => {
    await deleteSupplier(id);
    suppliers.value = suppliers.value.filter((item) => item.id !== id);
  };

  return {
    suppliers,
    loading,
    load,
    create,
    update,
    remove,
  };
});

