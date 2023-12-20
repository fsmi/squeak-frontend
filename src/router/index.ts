import { useAuth } from "@/stores/auth";
import { accessGranted, type AuthGuardPageMeta } from "@/utils/AuthGuard";
import { createRouter, createWebHistory } from "vue-router/auto";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
});

// AuthGuard-Middleware
router.beforeEach(async (to) => {
  const meta = to.meta as AuthGuardPageMeta;
  const { permissions } = await useAuth().user();
  if (!!meta.access) {
    const access = await meta
      .access()
      .then((required) => accessGranted(required, permissions));
    if (!access) {
      return {
        path: "/login",
        query: { next: to.path },
      };
    }
  }
});

export default router;
