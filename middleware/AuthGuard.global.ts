import { Permission } from "~/model/generated/graphql";
import { AuthGuardPageMeta, logicPermissionAnd } from "~/utils/AuthGuard";

export default defineNuxtRouteMiddleware((to, _) => {
    const meta = to.meta as AuthGuardPageMeta
    const nuxtApp = useNuxtApp();
    const access = meta.access ?? []
    const hasAccess = logicPermissionAnd(access, nuxtApp.$auth.hasPermission)

    if (!hasAccess) {
        return navigateTo({ path: `/login`, query: {next: to.path} })
    }
})