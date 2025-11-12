<template>
  <div class="suppliers-view">
    <div class="page-header">
      <div>
        <h2>Fournisseurs</h2>
        <p class="page-subtitle">Gérez les partenaires et fournisseurs pour vos importations.</p>
      </div>
      <el-button type="primary" @click="openDialog()">Nouveau fournisseur</el-button>
    </div>

    <el-table :data="supplierStore.suppliers" stripe border v-loading="supplierStore.loading" empty-text="Aucun fournisseur.">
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
            title="Supprimer ce fournisseur ?"
            @confirm="remove(row.id)"
          >
            <template #reference>
              <el-button size="small" type="danger">Supprimer</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialog.visible" :title="dialog.editing ? 'Modifier le fournisseur' : 'Nouveau fournisseur'" width="520px">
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
import { useSupplierStore } from "@/stores/suppliers";

const supplierStore = useSupplierStore();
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

const openDialog = (supplier?: (typeof supplierStore.suppliers)[number]) => {
  dialog.visible = true;
  dialog.loading = false;
  dialog.editing = Boolean(supplier);
  dialog.id = supplier?.id ?? null;
  dialog.form = {
    name: supplier?.name ?? "",
    email: supplier?.email ?? "",
    phone: supplier?.phone ?? "",
    address: supplier?.address ?? "",
    notes: supplier?.notes ?? "",
  };
};

const submit = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;

    dialog.loading = true;
    try {
      if (dialog.editing && dialog.id) {
        await supplierStore.update(dialog.id, dialog.form);
        ElMessage.success("Fournisseur mis à jour");
      } else {
        await supplierStore.create(dialog.form);
        ElMessage.success("Fournisseur créé");
      }
      dialog.visible = false;
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message ?? "Impossible d'enregistrer le fournisseur");
    } finally {
      dialog.loading = false;
    }
  });
};

const remove = async (id: number) => {
  try {
    await supplierStore.remove(id);
    ElMessage.success("Fournisseur supprimé");
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message ?? "Impossible de supprimer ce fournisseur");
  }
};

onMounted(() => {
  void supplierStore.load();
});
</script>

<style scoped>
.suppliers-view {
  padding: 1rem 0;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
</style>

