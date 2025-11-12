<template>
  <div class="sales-view">
    <div class="page-header">
      <div>
        <h2>Ventes</h2>
        <p class="page-subtitle">Enregistrez vos ventes, générez des factures et suivez les marges.</p>
      </div>
      <div class="sales-actions">
        <el-date-picker
          v-model="filters"
          type="daterange"
          range-separator="au"
          start-placeholder="Du"
          end-placeholder="Au"
          value-format="YYYY-MM-DD"
          @change="loadSales"
        />
        <el-button type="primary" @click="showSaleDialog = true">Nouvelle vente</el-button>
        <el-button @click="exportCsv" :loading="exporting">Exporter CSV</el-button>
      </div>
    </div>

    <el-table :data="salesStore.sales" stripe border v-loading="salesStore.loading" empty-text="Aucune vente enregistrée.">
      <el-table-column prop="id" label="#" width="80" />
      <el-table-column prop="clientName" label="Client" min-width="180" />
      <el-table-column label="Contact" min-width="200">
        <template #default="{ row }">
          <div class="contact-info">
            <span v-if="row.clientEmail || row.client?.email">{{ row.clientEmail ?? row.client?.email }}</span>
            <span v-if="row.clientPhone || row.client?.phone">{{ row.clientPhone ?? row.client?.phone }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="Date" width="140">
        <template #default="{ row }">{{ formatDate(row.date) }}</template>
      </el-table-column>
      <el-table-column label="Total" width="140">
        <template #default="{ row }">{{ formatCurrency(row.totalAmount) }}</template>
      </el-table-column>
      <el-table-column label="Marge" width="140">
        <template #default="{ row }">
          {{ formatCurrency(Number(row.totalAmount) - Number(row.totalCost)) }}
        </template>
      </el-table-column>
      <el-table-column label="Produits" min-width="220">
        <template #default="{ row }">
          <ul class="sale-items">
            <li v-for="item in row.items" :key="item.id">
              {{ item.quantity }} x {{ item.champagne.name }}
              <span>{{ formatCurrency(item.unitPrice) }}</span>
            </li>
          </ul>
        </template>
      </el-table-column>
      <el-table-column label="Actions" width="150">
        <template #default="{ row }">
          <el-button link type="primary" @click="downloadInvoice(row.id)">Facture</el-button>
        </template>
      </el-table-column>
    </el-table>

    <SaleForm
      v-model="showSaleDialog"
      :champagnes="stockStore.items"
      :clients="clientStore.clients"
      :submitting="creating"
      @submit="createSale"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import SaleForm from "@/components/SaleForm.vue";
import { useSalesStore } from "@/stores/sales";
import { useStockStore } from "@/stores/stock";
import { useClientStore } from "@/stores/clients";

const salesStore = useSalesStore();
const stockStore = useStockStore();
const clientStore = useClientStore();

const showSaleDialog = ref(false);
const creating = ref(false);
const exporting = ref(false);
const filters = ref<[string, string] | null>(null);

const loadSales = async () => {
  try {
    await salesStore.load(
      filters.value
        ? { from: filters.value[0], to: filters.value[1] }
        : {},
    );
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message ?? "Impossible de charger les ventes");
  }
};

const createSale = async (payload: any) => {
  creating.value = true;
  try {
    await salesStore.create(payload);
    ElMessage.success("Vente enregistrée");
    showSaleDialog.value = false;
    await Promise.all([loadSales(), stockStore.load()]);
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message ?? "Erreur lors de l'enregistrement");
  } finally {
    creating.value = false;
  }
};

const downloadInvoice = async (id: number) => {
  try {
    const blob = await salesStore.getInvoice(id);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `invoice-${id}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message ?? "Impossible de générer la facture");
  }
};

const exportCsv = async () => {
  exporting.value = true;
  try {
    const blob = await salesStore.getSalesCsv(
      filters.value
        ? { from: filters.value[0], to: filters.value[1] }
        : {},
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sales.csv";
    link.click();
    URL.revokeObjectURL(url);
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message ?? "Impossible d'exporter les ventes");
  } finally {
    exporting.value = false;
  }
};

const formatCurrency = (value: number | string) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(
    Number(value),
  );

const formatDate = (value: string) => new Date(value).toLocaleDateString("fr-FR");

onMounted(() => {
  void Promise.all([stockStore.load(), clientStore.load(), loadSales()]);
});
</script>

<style scoped>
.sales-view {
  padding: 1rem 0;
}

.sales-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  flex-wrap: wrap;
}

.sale-items {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.25rem;
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
</style>

