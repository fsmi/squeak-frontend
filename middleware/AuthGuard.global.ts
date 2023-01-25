import { Permission } from "~/model/generated/graphql";
import { AuthGuardPageMeta } from "~/utils/AuthGuard";

const logicPermissionAnd = (permissions: Permission[], checker: (permission: Permission) => boolean | undefined) => {
    return permissions
        .map((permission) => checker(permission))
        .reduce((prev, current) => prev && current, true);
}

export default defineNuxtRouteMiddleware((to, _) => {
    const meta = to.meta as AuthGuardPageMeta
    const nuxtApp = useNuxtApp();
    const access = meta.access ?? []
    const hasAccess = logicPermissionAnd(access, nuxtApp.$auth.hasPermission)

    if (!hasAccess) {
        return navigateTo({ path: `/login`, query: {next: to.path} })
    }

    const acl = meta.acl ?? [];
    acl.forEach(([permissions, cb]) => {
        const permitted = logicPermissionAnd(permissions, nuxtApp.$auth.hasPermission);
        cb(!!permitted);
    })
})