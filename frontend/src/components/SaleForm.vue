<template>
  <el-dialog v-model="visible" title="Nouvelle vente" width="720px" @close="reset">
    <el-form :model="form" label-width="140px" :rules="rules" ref="formRef">
      <el-form-item label="Client enregistré">
        <div class="client-select">
          <el-select
            v-model="form.clientId"
            placeholder="Sélectionnez un client"
            filterable
            clearable
            :disabled="clients.length === 0"
            @change="selectClient"
          >
            <el-option v-for="client in clients" :key="client.id" :label="client.name" :value="client.id" />
          </el-select>
          <el-link type="primary" @click="goToClients">Gérer les clients</el-link>
        </div>
      </el-form-item>
      <el-form-item label="Client" prop="clientName">
        <el-input v-model="form.clientName" placeholder="Nom du client" />
      </el-form-item>
      <el-form-item label="Email">
        <el-input v-model="form.clientEmail" placeholder="Email du client" />
      </el-form-item>
      <el-form-item label="Téléphone">
        <el-input v-model="form.clientPhone" placeholder="Téléphone du client" />
      </el-form-item>
      <el-form-item label="Date">
        <el-date-picker
          v-model="form.date"
          type="date"
          format="DD/MM/YYYY"
          value-format="YYYY-MM-DD"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="Notes">
        <el-input
          v-model="form.notes"
          type="textarea"
          :rows="3"
          placeholder="Informations complémentaires"
        />
      </el-form-item>
      <el-divider />
      <div class="line-header">
        <h4>Lignes de vente</h4>
        <el-button type="primary" plain size="small" @click="addLine">Ajouter une ligne</el-button>
      </div>
      <div v-for="(item, index) in form.items" :key="item.id" class="sale-line">
        <el-row :gutter="12">
          <el-col :span="10">
            <el-form-item :prop="`items.${index}.champagneId`" :rules="[{ required: true, message: 'Champagne obligatoire' }]">
              <el-select v-model="item.champagneId" placeholder="Champagne" filterable>
                <el-option
                  v-for="champagne in champagnes"
                  :key="champagne.id"
                  :label="formatChampagneLabel(champagne)"
                  :value="champagne.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item :prop="`items.${index}.quantity`" :rules="[{ required: true, message: 'Quantité' }]">
              <el-input-number v-model="item.quantity" :min="1" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item :prop="`items.${index}.unitPrice`" :rules="[{ required: true, message: 'Prix' }]">
              <el-input-number v-model="item.unitPrice" :min="0" :step="0.5" />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label-width="0">
              <div class="line-total">
                <span>Total</span>
                <strong>{{ formatCurrency(item.quantity * item.unitPrice) }}</strong>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <div class="line-actions">
          <el-button type="danger" text size="small" @click="removeLine(index)">Retirer</el-button>
        </div>
        <el-divider v-if="index < form.items.length - 1" />
      </div>
      <el-alert v-if="form.items.length === 0" title="Ajoutez au moins un produit à la vente" type="warning" :closable="false" />
      <div class="sale-summary">
        <span>Total général</span>
        <strong>{{ formatCurrency(totalAmount) }}</strong>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">Annuler</el-button>
      <el-button type="primary" :loading="submitting" @click="submit">Enregistrer</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import type { Champagne, Client } from "@/types";

interface SaleLine {
  id: number;
  champagneId: number | null;
  quantity: number;
  unitPrice: number;
}

const props = defineProps<{
  champagnes: Champagne[];
  clients: Client[];
  modelValue: boolean;
  submitting?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
  (e: "submit", payload: any): void;
}>();

const router = useRouter();
const visible = ref(props.modelValue);

watch(
  () => props.modelValue,
  (value) => {
    visible.value = value;
  },
);

watch(visible, (value) => emit("update:modelValue", value));

const formRef = ref();
const form = reactive({
  clientId: null as number | null,
  clientName: "",
  clientEmail: "",
  clientPhone: "",
  date: "",
  notes: "",
  items: [] as SaleLine[],
});

const rules = {
  clientName: [
    {
      required: true,
      trigger: "blur",
      validator: (_: unknown, value: string, callback: (error?: Error) => void) => {
        if (form.clientId || (value && value.trim().length > 0)) {
          callback();
        } else {
          callback(new Error("Sélectionnez ou renseignez un client"));
        }
      },
    },
  ],
};

const selectClient = (id: number | null) => {
  if (!id) {
    form.clientId = null;
    form.clientName = "";
    form.clientEmail = "";
    form.clientPhone = "";
    return;
  }
  const client = props.clients.find((item) => item.id === id);
  if (client) {
    form.clientName = client.name;
    form.clientEmail = client.email ?? "";
    form.clientPhone = client.phone ?? "";
  }
};

const addLine = () => {
  form.items.push({
    id: Date.now(),
    champagneId: null,
    quantity: 1,
    unitPrice: 0,
  });
};

const removeLine = (index: number) => {
  form.items.splice(index, 1);
};

const reset = () => {
  form.clientId = null;
  form.clientName = "";
  form.clientEmail = "";
  form.clientPhone = "";
  form.date = "";
  form.notes = "";
  form.items = [];
};

const submit = () => {
  if (form.items.length === 0) {
    ElMessage.warning("Ajoutez au moins un article");
    return;
  }

  formRef.value?.validate((valid: boolean) => {
    if (!valid) {
      return;
    }

    const payload = {
      clientId: form.clientId ?? undefined,
      clientName: form.clientName || undefined,
      clientEmail: form.clientEmail || undefined,
      clientPhone: form.clientPhone || undefined,
      date: form.date || undefined,
      notes: form.notes || undefined,
      items: form.items.map((item) => ({
        champagneId: item.champagneId!,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    };

    emit("submit", payload);
  });
};

const totalAmount = computed(() =>
  form.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
);

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(value);

const formatChampagneLabel = (champagne: Champagne) =>
  champagne.vintage ? `${champagne.name} - ${champagne.vintage}` : champagne.name;

const goToClients = () => {
  visible.value = false;
  router.push("/clients");
};
</script>

<style scoped>
.line-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.sale-line {
  margin-bottom: 0.5rem;
}

.line-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f3f4f6;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
}

.line-actions {
  display: flex;
  justify-content: flex-end;
}

.client-select {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.sale-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1.5rem;
  font-size: 1.1rem;
  font-weight: 600;
}
</style>

