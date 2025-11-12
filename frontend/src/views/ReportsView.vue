<template>
  <div class="reports-view">
    <div class="page-header">
      <div>
        <h2>Reporting</h2>
        <p class="page-subtitle">Analyse des performances, des marges et du stock.</p>
      </div>
      <div class="filters">
        <el-date-picker
          v-model="selectedYear"
          type="year"
          placeholder="Année"
          :clearable="false"
          @change="loadReport"
        />
        <el-button @click="loadReport" :loading="reportStore.loading">Actualiser</el-button>
      </div>
    </div>

    <ReportChart
      v-if="report?.monthly"
      title="Ventes mensuelles et marges"
      :monthly="report.monthly"
    >
      <template #actions>
        <el-tag type="success">Année {{ report.year }}</el-tag>
      </template>
    </ReportChart>

    <el-row :gutter="20" style="margin-top: 1.5rem">
      <el-col :xs="24" :md="12">
        <el-card>
          <template #header>
            <h3>Répartition du stock</h3>
          </template>
          <el-table :data="report?.stockSummary ?? []" size="small" empty-text="Pas de stock.">
            <el-table-column prop="name" label="Champagne" />
            <el-table-column prop="quantity" label="Quantité" width="110" />
            <el-table-column label="Valeur" width="140">
              <template #default="{ row }">{{ formatCurrency(row.stockValue) }}</template>
            </el-table-column>
          </el-table>
          <div class="card-footer" v-if="report">
            <span>Total stock</span>
            <strong>{{ formatCurrency(report.totalStockValue) }}</strong>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="12">
        <el-card>
          <template #header>
            <h3>Mouvements récents</h3>
          </template>
          <el-timeline v-if="report?.recentMovements?.length">
            <el-timeline-item
              v-for="movement in report.recentMovements"
              :key="movement.id"
              :timestamp="formatDateTime(movement.createdAt)"
              :type="movement.type === 'IN' ? 'success' : 'danger'"
            >
              <div class="movement-item">
                <strong>{{ movement.champagne }}</strong>
                <span>{{ movement.type === 'IN' ? '+' : '-' }}{{ movement.quantity }} btls</span>
                <small>{{ movement.reason }}</small>
              </div>
            </el-timeline-item>
          </el-timeline>
          <el-empty v-else description="Pas de mouvement récent." />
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

const reportStore = useReportStore();
const selectedYear = ref(new Date().getFullYear());

const loadReport = async () => {
  try {
    await reportStore.load(selectedYear.value);
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message ?? "Impossible de charger le reporting");
  }
};

onMounted(() => {
  void loadReport();
});

const report = computed(() => reportStore.overview);

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(value);

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
</script>

<style scoped>
.reports-view {
  padding: 1rem 0 2rem;
}

.filters {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 1rem;
  font-weight: 600;
}

.movement-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
</style>

