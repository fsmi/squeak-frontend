import { useAuth } from "@/stores/auth";
import { accessGranted, type AuthGuardPageMeta } from "@/utils/AuthGuard";
import { createRouter, createWebHistory } from "vue-router/auto";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
});

// AuthGuard-Middleware
router.beforeEach(async (to) => {
  const meta = to.meta as AuthGuardPageMeta;
  const $auth = await useAuth();
  if (meta.access) {
    const access = await meta
      .access()
      .then(async (required) =>
        accessGranted(required, await $auth.allPermissions()),
      );
    if (!access && !$auth.isAuthenticated) {
      return {
        path: "/login",
        query: { next: to.path },
      };
    } else if (!access) {
      return {
        path: "/",
        query: { error: "unauthorized" },
      };
    }
  }
});

export default router;
