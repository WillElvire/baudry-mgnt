import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/login",
      name: "login",
      component: () => import("@/views/LoginView.vue"),
    },
    {
      path: "/dashboard",
      name: "dashboard",
      component: () => import("@/views/DashboardView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/stock",
      name: "stock",
      component: () => import("@/views/StockView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/imports",
      name: "imports",
      component: () => import("@/views/ImportsView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/suppliers",
      name: "suppliers",
      component: () => import("@/views/SuppliersView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/sales",
      name: "sales",
      component: () => import("@/views/SalesView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/clients",
      name: "clients",
      component: () => import("@/views/ClientsView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/reports",
      name: "reports",
      component: () => import("@/views/ReportsView.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: "/dashboard",
    },
  ],
});

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore();
  const isAuthenticated = auth.isAuthenticated;

  if (to.meta.requiresAuth && !isAuthenticated) {
    return next({ path: "/login", query: { redirect: to.fullPath } });
  }

  if (to.path === "/login" && isAuthenticated) {
    return next("/dashboard");
  }

  return next();
});

export default router;

