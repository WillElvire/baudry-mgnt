<template>
  <el-card class="shadow">
    <template #header>
      <div class="stock-header">
        <span>Inventaire des Champagnes</span>
        <el-button type="primary" @click="onNew">Ajouter</el-button>
      </div>
    </template>

    <el-table :data="champagnes" stripe height="500" empty-text="Aucun champagne pour le moment.">
      <el-table-column prop="name" label="Nom" min-width="200" />
      <el-table-column prop="vintage" label="Millésime" width="110" />
      <el-table-column prop="quantity" label="Quantité" width="120" />
      <el-table-column label="Prix unitaire" width="140">
        <template #default="{ row }">
          {{ formatCurrency(row.unitPrice) }}
        </template>
      </el-table-column>
      <el-table-column label="Actions" width="220">
        <template #default="{ row }">
          <el-button size="small" @click="emit('edit', row)">Modifier</el-button>
          <el-button size="small" type="success" @click="emit('adjust', row)">Mouvement</el-button>
          <el-popconfirm
            width="240"
            confirm-button-text="Supprimer"
            cancel-button-text="Annuler"
            title="Supprimer ce champagne ?"
            @confirm="emit('delete', row)"
          >
            <template #reference>
              <el-button size="small" type="danger">Supprimer</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script setup lang="ts">
import type { Champagne } from "@/types";

const props = defineProps<{
  champagnes: Champagne[];
}>();

const emit = defineEmits<{
  (e: "create"): void;
  (e: "edit", champagne: Champagne): void;
  (e: "delete", champagne: Champagne): void;
  (e: "adjust", champagne: Champagne): void;
}>();

const onNew = () => {
  emit("create");
};

const formatCurrency = (value: number | string) => {
  const amount = typeof value === "string" ? Number(value ?? 0) : value ?? 0;
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(
    amount,
  );
};
</script>

<style scoped>
.stock-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}
</style>

