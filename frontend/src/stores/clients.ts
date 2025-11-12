import { defineStore } from "pinia";
import { ref } from "vue";
import type { Client, ClientPayload } from "@/types";
import {
  fetchClients,
  createClient,
  updateClient,
  deleteClient,
} from "@/services/clients.service";

export const useClientStore = defineStore("clients", () => {
  const clients = ref<Client[]>([]);
  const loading = ref(false);

  const load = async () => {
    loading.value = true;
    try {
      const data = await fetchClients();
      clients.value = data.sort((a, b) => a.name.localeCompare(b.name));
    } finally {
      loading.value = false;
    }
  };

  const create = async (payload: ClientPayload) => {
    const client = await createClient(payload);
    clients.value = [...clients.value, client].sort((a, b) => a.name.localeCompare(b.name));
    return client;
  };

  const update = async (id: number, payload: Partial<ClientPayload>) => {
    const client = await updateClient(id, payload);
    clients.value = clients.value
      .map((item) => (item.id === id ? client : item))
      .sort((a, b) => a.name.localeCompare(b.name));
    return client;
  };

  const remove = async (id: number) => {
    await deleteClient(id);
    clients.value = clients.value.filter((item) => item.id !== id);
  };

  return {
    clients,
    loading,
    load,
    create,
    update,
    remove,
  };
});

