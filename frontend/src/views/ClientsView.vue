<template>
  <div class="clients-view">
    <div class="page-header">
      <div>
        <h2>Clients</h2>
        <p class="page-subtitle">Enregistrez vos clients pour faciliter la création des ventes.</p>
      </div>
      <el-button type="primary" @click="openDialog()">Nouveau client</el-button>
    </div>

    <el-table :data="clientStore.clients" stripe border v-loading="clientStore.loading" empty-text="Aucun client.">
      <el-table-column prop="name" label="Nom" min-width="200" />
      <el-table-column label="Contact" min-width="220">
        <template #default="{ row }">
          <div class="contact-info">
            <span v-if="row.email">{{ row.email }}</span>
            <span v-if="row.phone">{{ row.phone }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="address" label="Adresse" min-width="200" />
      <el-table-column label="Actions" width="180">
        <template #default="{ row }">
          <el-button size="small" @click="openDialog(row)">Modifier</el-button>
          <el-popconfirm
            width="220"
            confirm-button-text="Supprimer"
            cancel-button-text="Annuler"
            title="Supprimer ce client ?"
            @confirm="remove(row.id)"
          >
            <template #reference>
              <el-button size="small" type="danger">Supprimer</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialog.visible" :title="dialog.editing ? 'Modifier le client' : 'Nouveau client'" width="520px">
      <el-form :model="dialog.form" :rules="rules" label-width="130px" ref="formRef">
        <el-form-item label="Nom" prop="name">
          <el-input v-model="dialog.form.name" />
        </el-form-item>
        <el-form-item label="Email">
          <el-input v-model="dialog.form.email" />
        </el-form-item>
        <el-form-item label="Téléphone">
          <el-input v-model="dialog.form.phone" />
        </el-form-item>
        <el-form-item label="Adresse">
          <el-input v-model="dialog.form.address" />
        </el-form-item>
        <el-form-item label="Notes">
          <el-input v-model="dialog.form.notes" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog.visible = false">Annuler</el-button>
        <el-button type="primary" :loading="dialog.loading" @click="submit">
          {{ dialog.editing ? "Mettre à jour" : "Enregistrer" }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { useClientStore } from "@/stores/clients";

const clientStore = useClientStore();
const formRef = ref();

const dialog = reactive({
  visible: false,
  loading: false,
  editing: false,
  id: null as number | null,
  form: {
    name: "",
    email: "",
    phone: "",
    address: "",
    notes: "",
  },
});

const rules = {
  name: [{ required: true, message: "Nom obligatoire", trigger: "blur" }],
};

const openDialog = (client?: (typeof clientStore.clients)[number]) => {
  dialog.visible = true;
  dialog.loading = false;
  dialog.editing = Boolean(client);
  dialog.id = client?.id ?? null;
  dialog.form = {
    name: client?.name ?? "",
    email: client?.email ?? "",
    phone: client?.phone ?? "",
    address: client?.address ?? "",
    notes: client?.notes ?? "",
  };
};

const submit = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;

    dialog.loading = true;
    try {
      if (dialog.editing && dialog.id) {
        await clientStore.update(dialog.id, dialog.form);
        ElMessage.success("Client mis à jour");
      } else {
        await clientStore.create(dialog.form);
        ElMessage.success("Client créé");
      }
      dialog.visible = false;
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message ?? "Impossible d'enregistrer le client");
    } finally {
      dialog.loading = false;
    }
  });
};

const remove = async (id: number) => {
  try {
    await clientStore.remove(id);
    ElMessage.success("Client supprimé");
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message ?? "Impossible de supprimer ce client");
  }
};

onMounted(() => {
  void clientStore.load();
});
</script>

<style scoped>
.clients-view {
  padding: 1rem 0;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
</style>

