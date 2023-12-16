import { logicPermissionAnd, type AuthGuardPageMeta } from "@/utils/AuthGuard";

export default defineNuxtRouteMiddleware((to) => {
  const meta = to.meta as AuthGuardPageMeta;
  const nuxtApp = useNuxtApp();
  const access = meta.access ?? [];
  const hasAccess = logicPermissionAnd(access, nuxtApp.$auth.hasPermission);

  if (!hasAccess) {
    return navigateTo({
      path: nuxtApp.$localePath("/login"),
      query: { next: to.path },
    });
  }
});
