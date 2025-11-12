import { defineStore } from "pinia";
import { ref } from "vue";
import type { ImportBatch } from "@/types";
import { createImportBatch, fetchImportBatches, type ImportBatchPayload } from "@/services/imports.service";

export const useImportStore = defineStore("imports", () => {
  const batches = ref<ImportBatch[]>([]);
  const loading = ref(false);

  const load = async () => {
    loading.value = true;
    try {
      batches.value = await fetchImportBatches();
    } finally {
      loading.value = false;
    }
  };

  const create = async (payload: ImportBatchPayload) => {
    const batch = await createImportBatch(payload);
    batches.value = [batch, ...batches.value];
    return batch;
  };

  return {
    batches,
    loading,
    load,
    create,
  };
});

