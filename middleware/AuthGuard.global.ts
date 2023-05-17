import { AuthGuardPageMeta, logicPermissionAnd } from "~/utils/AuthGuard";

export default defineNuxtRouteMiddleware((to) => {
  const meta = to.meta as AuthGuardPageMeta;
  const nuxtApp = useNuxtApp();
  const access = meta.access ?? [];
  const hasAccess = logicPermissionAnd(access, nuxtApp.$auth.hasPermission);
  const localePath = useLocalePath();

  if (!hasAccess) {
    return navigateTo({ path: localePath("/login"), query: { next: to.path } });
  }
});
