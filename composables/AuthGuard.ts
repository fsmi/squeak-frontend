import { Permission } from "~/model/generated/graphql";
import { navigateTo, useNuxtApp } from "#app";

export const useAuthGuard = (permissions: Permission[]) => {
    const nuxtApp = useNuxtApp();
    return async (from: String) => {
        const hasPermissions = permissions
            .map((permission) => nuxtApp.$auth.hasPermission(permission))
            .reduce((prev, current) => prev && current, true);
        if (!hasPermissions) {
            console.log("sofjsafj", from)
            await navigateTo({ path: `/login`, query: {next: `${from}`} })
        }
    }
}