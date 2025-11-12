<template>
  <div class="dashboard">
    <div class="page-header">
      <div>
        <h2>Tableau de bord</h2>
        <p class="page-subtitle">Vue synthétique du stock et des ventes</p>
      </div>
      <el-date-picker
        v-model="selectedYear"
        type="year"
        placeholder="Sélectionner une année"
        :clearable="false"
        @change="loadData"
      />
    </div>

    <el-row :gutter="20" class="cards">
      <el-col :xs="24" :sm="12" :md="6" v-for="card in cards" :key="card.label">
        <el-card>
          <div class="card-stat">
            <h3>{{ card.label }}</h3>
            <strong>{{ card.value }}</strong>
            <small v-if="card.detail">{{ card.detail }}</small>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 1.5rem">
      <el-col :xs="24" :md="16">
        <ReportChart
          v-if="report?.monthly"
          title="Ventes mensuelles et marge"
          :monthly="report.monthly"
        />
        <el-empty v-else description="Pas de données pour l'instant." />
      </el-col>
      <el-col :xs="24" :md="8">
        <el-card class="stock-card">
          <template #header>
            <h3>Top Stock</h3>
          </template>
          <el-skeleton v-if="stockStore.loading" :rows="5" animated />
          <el-table
            v-else
            :data="topStock"
            size="small"
            empty-text="Pas de stock."
            :show-header="false"
          >
            <el-table-column>
              <template #default="{ row }">
                <div class="stock-item">
                  <span>{{ row.name }}</span>
                  <strong>{{ row.quantity }} btls</strong>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import ReportChart from "@/components/ReportChart.vue";
import { useReportStore } from "@/stores/reports";
import { useStockStore } from "@/stores/stock";
import { useSalesStore } from "@/stores/sales";

const reportStore = useReportStore();
const stockStore = useStockStore();
const salesStore = useSalesStore();

const selectedYear = ref(new Date().getFullYear());

const loadData = async () => {
  try {
    await Promise.all([
      reportStore.load(selectedYear.value),
      stockStore.load(),
      salesStore.load({ from: `${selectedYear.value}-01-01`, to: `${selectedYear.value}-12-31` }),
    ]);
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message ?? "Impossible de charger le tableau de bord");
  }
};

onMounted(() => {
  void loadData();
});

const report = computed(() => reportStore.overview);

const currency = (value: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(value);

const cards = computed(() => {
  const totalSales = report.value?.monthly.reduce((sum, item) => sum + item.totalAmount, 0) ?? 0;
  const totalMargin = report.value?.monthly.reduce((sum, item) => sum + item.margin, 0) ?? 0;
  const stockValue = report.value?.totalStockValue ?? 0;
  const totalBottles =
    report.value?.stockSummary.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return [
    { label: "Chiffre d'affaires", value: currency(totalSales) },
    { label: "Marge annuelle", value: currency(totalMargin) },
    { label: "Valeur du stock", value: currency(stockValue) },
    { label: "Bouteilles en stock", value: `${totalBottles}` },
  ];
});

const topStock = computed(() => stockStore.items.slice(0, 5));
</script>

<style scoped>
.dashboard {
  padding: 1rem 0;
}

.page-subtitle {
  margin: 0.25rem 0 0;
  color: #6b7280;
}

.cards {
  margin-bottom: 1rem;
}

.stock-card {
  min-height: 420px;
}

.stock-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

