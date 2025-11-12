<template>
  <div class="login-page">
    <el-card class="login-card">
      <div class="login-header">
        <h2>Champagne Manager</h2>
        <p>Connectez-vous pour gérer vos stocks et vos ventes.</p>
      </div>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent>
        <el-form-item label="Email" prop="email">
          <el-input v-model="form.email" placeholder="vous@maison-champagne.fr" />
        </el-form-item>
        <el-form-item label="Mot de passe" prop="password">
          <el-input v-model="form.password" type="password" show-password />
        </el-form-item>
        <el-button type="primary" class="login-button" :loading="loading" @click="submit">
          Se connecter
        </el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const formRef = ref();
const loading = ref(false);

const form = reactive({
  email: "",
  password: "",
});

const rules = {
  email: [
    { required: true, message: "Email obligatoire", trigger: "blur" },
    { type: "email", message: "Email invalide", trigger: "blur" },
  ],
  password: [{ required: true, message: "Mot de passe obligatoire", trigger: "blur" }],
};

const submit = () => {
  formRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    try {
      loading.value = true;
      await auth.login({ email: form.email, password: form.password });
      const redirect = (route.query.redirect as string) ?? "/dashboard";
      router.push(redirect);
      ElMessage.success("Connexion réussie !");
    } catch (error: any) {
      ElMessage.error(error?.response?.data?.message ?? "Identifiants invalides");
    } finally {
      loading.value = false;
    }
  });
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #fde68a, #f59e0b);
  padding: 2rem;
}

.login-card {
  width: 100%;
  max-width: 420px;
  padding: 2rem;
  box-shadow: 0 25px 50px -12px rgba(30, 64, 175, 0.25);
}

.login-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.login-header h2 {
  margin: 0 0 0.5rem;
}

.login-button {
  width: 100%;
  margin-top: 1rem;
}
</style>

