import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { login as apiLogin } from "@/services/auth.service";
import type { AuthResponse, LoginPayload, User } from "@/types";

const TOKEN_KEY = "champagne_token";
const USER_KEY = "champagne_user";

const loadStoredUser = (): User | null => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

export const useAuthStore = defineStore("auth", () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY));
  const user = ref<User | null>(loadStoredUser());

  const isAuthenticated = computed(() => Boolean(token.value));
  const isAdmin = computed(() => user.value?.role === "ADMIN");

  const setSession = (data: AuthResponse) => {
    token.value = data.token;
    user.value = data.user;
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  };

  const login = async (credentials: LoginPayload) => {
    const response = await apiLogin(credentials);
    setSession(response);
    return response;
  };

  const logout = async () => {
    token.value = null;
    user.value = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  return {
    token,
    user,
    isAuthenticated,
    isAdmin,
    login,
    logout,
    setSession,
  };
});

