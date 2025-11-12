<template>
  <div class="imports-view">
    <div class="page-header">
      <div>
        <h2>Importations</h2>
        <p class="page-subtitle">Enregistrez vos arrivages et mettez à jour le stock automatiquement.</p>
      </div>
      <el-button type="primary" @click="openDialog">Nouvelle importation</el-button>
    </div>

    <el-table
      :data="importStore.batches"
      stripe
      border
      v-loading="importStore.loading"
      empty-text="Aucun lot importé."
    >
      <el-table-column label="Fournisseur" min-width="180">
        <template #default="{ row }">
          {{ row.supplier?.name ?? "—" }}
        </template>
      </el-table-column>
      <el-table-column prop="invoiceRef" label="Facture" width="120" />
      <el-table-column label="Date" width="160">
        <template #default="{ row }">
          {{ formatDate(row.importDate) }}
        </template>
      </el-table-column>
      <el-table-column label="Montant" width="140">
        <template #default="{ row }">
          {{ formatCurrency(row.totalCost) }}
        </template>
      </el-table-column>
      <el-table-column label="Produits" min-width="220">
        <template #default="{ row }">
          <ul class="import-items">
            <li v-for="item in row.items" :key="item.id">
              {{ item.quantity }} x {{ item.champagne?.name }}
              <span>{{ formatCurrency(item.unitCost) }}</span>
            </li>
          </ul>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialog.visible" title="Nouvelle importation" width="700px">
      <el-form :model="dialog.form" :rules="rules" label-width="150px" ref="formRef">
        <el-form-item label="Fournisseur" prop="supplierId">
          <div class="supplier-select">
            <el-select
              v-model="dialog.form.supplierId"
              placeholder="Sélectionnez un fournisseur"
              filterable
              clearable
              :disabled="supplierStore.suppliers.length === 0"
            >
              <el-option
                v-for="supplier in supplierStore.suppliers"
                :key="supplier.id"
                :label="supplier.name"
                :value="supplier.id"
              />
            </el-select>
            <el-link type="primary" @click="goToSuppliers">Gérer les fournisseurs</el-link>
          </div>
        </el-form-item>
        <el-form-item label="Référence facture">
          <el-input v-model="dialog.form.invoiceRef" />
        </el-form-item>
        <el-form-item label="Date d'import">
          <el-date-picker v-model="dialog.form.importDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="Notes">
          <el-input v-model="dialog.form.notes" type="textarea" :rows="3" />
        </el-form-item>
        <el-divider />
        <div class="line-header">
          <h4>Articles</h4>
          <el-button type="primary" plain size="small" @click="addItem">Ajouter</el-button>
        </div>
        <el-alert
          v-if="dialog.form.items.length === 0"
          type="warning"
          :closable="false"
          title="Ajoutez au moins un article au lot."
        />
        <div v-for="(item, index) in dialog.form.items" :key="item.id" class="import-line">
          <el-row :gutter="12">
            <el-col :span="12">
              <el-form-item :prop="`items.${index}.champagneId`" :rules="[{ required: true, message: 'Champagne obligatoire' }]">
                <el-select v-model="item.champagneId" placeholder="Champagne" filterable>
                  <el-option
                    v-for="champagne in stockStore.items"
                    :key="champagne.id"
                    :label="formatChampagneLabel(champagne)"
                    :value="champagne.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :prop="`items.${index}.quantity`" :rules="[{ required: true, message: 'Quantité' }]">
                <el-input-number v-model="item.quantity" :min="1" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item :prop="`items.${index}.unitCost`" :rules="[{ required: true, message: 'Coût' }]">
                <el-input-number v-model="item.unitCost" :min="0" :step="0.5" />
              </el-form-item>
            </el-col>
          </el-row>
          <div class="line-actions">
            <el-button type="danger" text size="small" @click="removeItem(index)">Retirer</el-button>
          </div>
          <el-divider v-if="index < dialog.form.items.length - 1" />
        </div>
      </el-form>
      <template #footer>
        <el-button @click="dialog.visible = false">Annuler</el-button>
        <el-button type="primary" :loading="dialog.loading" @click="submit">
          Enregistrer
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import { useImportStore } from "@/stores/imports";
import { useStockStore } from "@/stores/stock";
import { useSupplierStore } from "@/stores/suppliers";
import type { Champagne } from "@/types";

const importStore = useImportStore();
const stockStore = useStockStore();
const supplierStore = useSupplierStore();
const router = useRouter();

const formRef = ref();

const dialog = reactive({
  visible: false,
  loading: false,
  form: {
    supplierId: null as number | null,
    invoiceRef: "",
    importDate: "",
    notes: "",
    items: [] as Array<{
      id: number;
      champagneId: number | null;
      quantity: number;
      unitCost: number;
    }>,
  },
});

const rules = {
  supplierId: [{ required: true, message: "Fournisseur obligatoire", trigger: "change" }],
};

const openDialog = () => {
  if (supplierStore.suppliers.length === 0) {
    ElMessage.warning("Ajoutez d'abord un fournisseur");
    router.push("/suppliers");
    return;
  }
  dialog.visible = true;
  dialog.loading = false;
  dialog.form = {
    supplierId: supplierStore.suppliers[0]?.id ?? null,
    invoiceRef: "",
    importDate: new Date().toISOString().slice(0, 10),
    notes: "",
    items: [],
  };
};

const addItem = () => {
  dialog.form.items.push({
    id: Date.now(),
    champagneId: null,
    quantity: 1,
    unitCost: 0,
  });
};

const removeItem = (index: number) => {
  dialog.form.items.splice(index, 1);
};

const submit = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (!valid || dialog.form.items.length === 0) {
      return;
    }
    dialog.loading = true;
    try {
      await importStore.create({
        supplierId: dialog.form.supplierId!,
        invoiceRef: dialog.form.invoiceRef || undefined,
        importDate: dialog.form.importDate,
        notes: dialog.form.notes || undefined,
        items: dialog.form.items.map((item) => ({
          champagneId: item.champagneId!,
          quantity: item.quantity,
          unitCost: item.unitCost,
        })),
      });
      ElMessage.success("Importation enregistrée");
      dialog.visible = false;
      await stockStore.load();
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message ?? "Impossible d'enregistrer l'importation");
    } finally {
      dialog.loading = false;
    }
  });
};

const formatCurrency = (value: number | string) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(
    Number(value),
  );

const formatDate = (value: string) => new Date(value).toLocaleDateString("fr-FR");

const formatChampagneLabel = (champagne: Champagne) =>
  champagne.vintage ? `${champagne.name} - ${champagne.vintage}` : champagne.name;

const goToSuppliers = () => {
  dialog.visible = false;
  router.push("/suppliers");
};

onMounted(() => {
  void Promise.all([importStore.load(), stockStore.load(), supplierStore.load()]);
});
</script>

<style scoped>
.imports-view {
  padding: 1rem 0;
}

.import-items {
  list-style: none;
  padding: 0;
  margin: 0;
}

.import-items li {
  display: flex;
  justify-content: space-between;
  font-size: 0.95rem;
}

.line-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.import-line {
  margin-bottom: 0.5rem;
}

.line-actions {
  display: flex;
  justify-content: flex-end;
}

.supplier-select {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}
</style>

