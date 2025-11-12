<template>
  <el-card class="chart-card">
    <template #header>
      <div class="chart-header">
        <h3>{{ title }}</h3>
        <slot name="actions" />
      </div>
    </template>
    <canvas ref="canvasRef" height="280"></canvas>
  </el-card>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import type { MonthlyReport } from "@/types";

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
);

const props = defineProps<{
  title: string;
  monthly: MonthlyReport[];
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);
const chart = ref<Chart | null>(null);

const labels = computed(() => props.monthly.map((item) => `M${item.month}`));

const amounts = computed(() => props.monthly.map((item) => item.totalAmount));
const margins = computed(() => props.monthly.map((item) => item.margin));

const buildChart = () => {
  if (!canvasRef.value) {
    return;
  }

  chart.value = new Chart(canvasRef.value, {
    type: "bar",
    data: {
      labels: labels.value,
      datasets: [
        {
          type: "bar" as const,
          label: "Chiffre d'affaires",
          data: amounts.value,
          backgroundColor: "rgba(59, 130, 246, 0.5)",
          borderColor: "#3b82f6",
          borderWidth: 1,
        },
        {
          type: "line" as const,
          label: "Marge",
          data: margins.value,
          borderColor: "#f59e0b",
          backgroundColor: "rgba(245, 158, 11, 0.5)",
          tension: 0.3,
          yAxisID: "y",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false,
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) =>
              new Intl.NumberFormat("fr-FR", {
                style: "currency",
                currency: "XOF",
                minimumFractionDigits: 0,
              }).format(Number(value)),
          },
        },
      },
    },
  });
};

onMounted(() => {
  buildChart();
});

watch(
  () => props.monthly,
  () => {
    if (!chart.value) {
      buildChart();
      return;
    }
    chart.value.data.labels = labels.value;
    chart.value.data.datasets[0].data = amounts.value;
    chart.value.data.datasets[1].data = margins.value;
    chart.value.update();
  },
  { deep: true },
);

onBeforeUnmount(() => {
  chart.value?.destroy();
});
</script>

<style scoped>
.chart-card {
  height: 420px;
}

.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>

