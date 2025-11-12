<template>
  <div class="stock-view">
    <div class="page-header">
      <div>
        <h2>Gestion du stock</h2>
        <p class="page-subtitle">Ajoutez, modifiez et suivez vos champagnes en temps réel.</p>
      </div>
      <el-button type="primary" @click="openCreate">Ajouter un champagne</el-button>
    </div>

    <StockTable
      :champagnes="stockStore.items"
      @create="openCreate"
      @edit="openEdit"
      @delete="confirmDelete"
      @adjust="openMovement"
    />

    <el-dialog v-model="createDialog.visible" :title="createDialog.title" width="520px">
      <el-form :model="createDialog.form" :rules="champagneRules" label-width="150px" ref="champagneFormRef">
        <el-form-item label="Nom" prop="name">
          <el-input v-model="createDialog.form.name" />
        </el-form-item>
        <el-form-item label="Millésime">
          <el-input-number v-model="createDialog.form.vintage" :min="1900" :max="2100" />
        </el-form-item>
        <el-form-item label="Description">
          <el-input v-model="createDialog.form.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="Quantité initiale">
          <el-input-number v-model="createDialog.form.quantity" :min="0" />
        </el-form-item>
        <el-form-item label="Prix unitaire (€)" prop="unitPrice">
          <el-input-number v-model="createDialog.form.unitPrice" :min="0" :step="0.5" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialog.visible = false">Annuler</el-button>
        <el-button type="primary" :loading="createDialog.loading" @click="submitChampagne">
          Enregistrer
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="movementDialog.visible" title="Mouvement de stock" width="480px">
      <el-form :model="movementDialog.form" :rules="movementRules" label-width="150px" ref="movementFormRef">
        <el-form-item label="Type" prop="type">
          <el-radio-group v-model="movementDialog.form.type">
            <el-radio-button label="IN">Entrée</el-radio-button>
            <el-radio-button label="OUT">Sortie</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="Quantité" prop="quantity">
          <el-input-number v-model="movementDialog.form.quantity" :min="1" />
        </el-form-item>
        <el-form-item label="Raison">
          <el-input v-model="movementDialog.form.reason" />
        </el-form-item>
        <el-form-item label="Référence">
          <el-input v-model="movementDialog.form.reference" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="movementDialog.visible = false">Annuler</el-button>
        <el-button type="primary" :loading="movementDialog.loading" @click="submitMovement">
          Valider
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ElMessageBox, ElMessage } from "element-plus";
import { onMounted, reactive, ref } from "vue";
import StockTable from "@/components/StockTable.vue";
import { useStockStore } from "@/stores/stock";
import type { Champagne } from "@/types";

const stockStore = useStockStore();

const champagneFormRef = ref();
const movementFormRef = ref();

const champagneRules = {
  name: [{ required: true, message: "Nom obligatoire", trigger: "blur" }],
  unitPrice: [{ required: true, message: "Prix obligatoire", trigger: "change" }],
};

const movementRules = {
  type: [{ required: true, message: "Type obligatoire", trigger: "change" }],
  quantity: [{ required: true, message: "Quantité obligatoire", trigger: "change" }],
};

const createDialog = reactive({
  visible: false,
  loading: false,
  title: "Nouveau champagne",
  editingId: null as number | null,
  form: {
    name: "",
    vintage: undefined as number | undefined,
    description: "",
    quantity: 0,
    unitPrice: 0,
  },
});

const movementDialog = reactive({
  visible: false,
  loading: false,
  champagneId: null as number | null,
  form: {
    type: "IN" as "IN" | "OUT",
    quantity: 1,
    reason: "",
    reference: "",
  },
});

const openCreate = () => {
  createDialog.visible = true;
  createDialog.title = "Nouveau champagne";
  createDialog.editingId = null;
  Object.assign(createDialog.form, {
    name: "",
    vintage: undefined,
    description: "",
    quantity: 0,
    unitPrice: 0,
  });
};

const openEdit = (champagne: Champagne) => {
  createDialog.visible = true;
  createDialog.title = `Modifier ${champagne.name}`;
  createDialog.editingId = champagne.id;
  Object.assign(createDialog.form, {
    name: champagne.name,
    vintage: champagne.vintage ?? undefined,
    description: champagne.description ?? "",
    quantity: champagne.quantity,
    unitPrice: Number(champagne.unitPrice),
  });
};

const openMovement = (champagne: Champagne) => {
  movementDialog.visible = true;
  movementDialog.champagneId = champagne.id;
  movementDialog.form.type = "IN";
  movementDialog.form.quantity = 1;
  movementDialog.form.reason = "";
  movementDialog.form.reference = "";
};

const submitChampagne = () => {
  champagneFormRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    createDialog.loading = true;
    try {
      if (createDialog.editingId) {
        await stockStore.update(createDialog.editingId, {
          name: createDialog.form.name,
          vintage: createDialog.form.vintage,
          description: createDialog.form.description,
          unitPrice: createDialog.form.unitPrice,
        });
        ElMessage.success("Champagne mis à jour");
      } else {
        await stockStore.create({
          ...createDialog.form,
          vintage: createDialog.form.vintage ?? null,
          description: createDialog.form.description ?? null,
        });
        ElMessage.success("Champagne créé");
      }
      createDialog.visible = false;
      await stockStore.load();
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message ?? "Erreur lors de l'enregistrement");
    } finally {
      createDialog.loading = false;
    }
  });
};

const submitMovement = () => {
  movementFormRef.value?.validate(async (valid: boolean) => {
    if (!valid || !movementDialog.champagneId) return;
    movementDialog.loading = true;
    try {
      await stockStore.adjustStock(movementDialog.champagneId, {
        type: movementDialog.form.type,
        quantity: movementDialog.form.quantity,
        reason: movementDialog.form.reason || undefined,
        reference: movementDialog.form.reference || undefined,
      });
      ElMessage.success("Mouvement enregistré");
      movementDialog.visible = false;
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message ?? "Impossible d'enregistrer le mouvement");
    } finally {
      movementDialog.loading = false;
    }
  });
};

const confirmDelete = (champagne: Champagne) => {
  ElMessageBox.confirm(
    `Supprimer ${champagne.name} ?`,
    "Confirmation",
    { type: "warning" },
  )
    .then(async () => {
      await stockStore.remove(champagne.id);
      ElMessage.success("Champagne supprimé");
    })
    .catch(() => {});
};

onMounted(() => {
  void stockStore.load();
});
</script>

<style scoped>
.stock-view {
  padding: 1rem 0;
}
</style>

