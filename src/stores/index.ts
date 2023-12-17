import { defineStore } from "pinia";
import type { AccountingPosition, Credentials, MutationLoginArgs, Permission } from "@/model/generated/graphql";
import { fetchCurrentActor, login } from "@/services/AuthService";
import router from "@/router";
import { useLocalStorage } from "@vueuse/core";

export { useCart } from "@/stores/cart";
export { usePreferences } from "@/stores/preferences"

export const useAuth = defineStore({
    id: 'auth',
    state: () => {
        return {
            actor: undefined as Omit<Credentials['user'], '__typename'> | undefined,
            token: useLocalStorage("auth", undefined as Credentials['token'] | undefined),
            permissions: undefined as Credentials['permissions'] | undefined,
        }
    },
    actions: {
        async login (data: MutationLoginArgs) {
            return await login(data).then(({state, result}) => {
                if (state === 'Success') {
                    this.actor = result.user
                    this.token = result.token
                    this.permissions = result.permissions
                }
            })
        },
        async fetchCurrentActor() {
            const { user, permissions } = await fetchCurrentActor();
            this.actor = user ?? undefined;
            this.permissions = permissions
        },
        async logout () {
            this.token = undefined;
            await this.fetchCurrentActor()
            router.push("/")
            // $toast.success($t("page.loginFlow.logoutSuccessfulMessage"));
        },
        hasPermission(permission: Permission) {
            return this.permissions?.includes(permission) ?? false
        }
    }

})

import type { Printer } from "@/model/generated/graphql";

export const useAccounting = defineStore({
    id: 'accounting',
    state: () => useLocalStorage<{
        printer: Printer['id'] | undefined;
        accountingPosition: AccountingPosition['id'] | undefined;
    }>('accounting', {
        printer: undefined,
        accountingPosition: undefined
    })
})