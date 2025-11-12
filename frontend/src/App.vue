<template>
  <div class="app-shell" :class="{ 'is-authenticated': isAuthenticated }">
    <el-container v-if="isAuthenticated" class="app-layout">
      <el-aside width="260px" class="sidebar">
        <div class="logo">
          <span>🍾</span>
          <h1>Champagne Manager</h1>
        </div>
        <el-menu
          router
          :default-active="route.path"
          background-color="#1f2937"
          text-color="#cbd5f5"
          active-text-color="#facc15"
        >
          <el-menu-item index="/dashboard">
            <el-icon><Menu /></el-icon>
            <span>Tableau de bord</span>
          </el-menu-item>
          <el-menu-item index="/stock">
            <el-icon><Box /></el-icon>
            <span>Stock</span>
          </el-menu-item>
          <el-menu-item index="/imports">
            <el-icon><Van /></el-icon>
            <span>Importations</span>
          </el-menu-item>
          <el-menu-item index="/suppliers">
            <el-icon><User /></el-icon>
            <span>Fournisseurs</span>
          </el-menu-item>
          <el-menu-item index="/clients">
            <el-icon><UserFilled /></el-icon>
            <span>Clients</span>
          </el-menu-item>
          <el-menu-item index="/sales">
            <el-icon><ShoppingCart /></el-icon>
            <span>Ventes</span>
          </el-menu-item>
          <el-menu-item index="/reports">
            <el-icon><DataAnalysis /></el-icon>
            <span>Reporting</span>
          </el-menu-item>
        </el-menu>
        <div class="sidebar-footer">
          <el-button type="danger" plain @click="logout">Se déconnecter</el-button>
        </div>
      </el-aside>
      <el-container>
        <el-header class="app-header">
          <div class="header-content">
            <div>
              <h2 class="welcome">Bienvenue, {{ auth.user?.firstName }}</h2>
              <span class="role">{{ auth.user?.role }}</span>
            </div>
            <el-tag v-if="auth.user?.role === 'ADMIN'" type="warning">Administrateur</el-tag>
          </div>
        </el-header>
        <el-main>
          <RouterView />
        </el-main>
      </el-container>
    </el-container>
    <RouterView v-else />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter, RouterView } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { Menu, Box, Van, ShoppingCart, DataAnalysis, User, UserFilled } from "@element-plus/icons-vue";

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const isAuthenticated = computed(() => auth.isAuthenticated);

const logout = async () => {
  await auth.logout();
  router.push("/login");
};
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  background-color: var(--el-bg-color);
}

.app-layout {
  min-height: 100vh;
}

.sidebar {
  background-color: #1f2937;
  color: #cbd5f5;
  display: flex;
  flex-direction: column;
  padding: 1rem 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1.5rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 1rem;
}

.logo span {
  font-size: 1.75rem;
}

.logo h1 {
  font-size: 1.1rem;
  font-weight: 600;
}

.app-header {
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.welcome {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 600;
}

.role {
  font-size: 0.85rem;
  color: #6b7280;
}

.sidebar-footer {
  margin-top: auto;
  padding: 1rem 1.5rem 0.5rem;
}

.sidebar :deep(.el-menu) {
  border-right: none;
}

.sidebar :deep(.el-menu-item) {
  height: 50px;
  line-height: 50px;
}
</style>

