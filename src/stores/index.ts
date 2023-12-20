import { defineStore } from "pinia";
import type { AccountingPosition, Credentials, MutationLoginArgs, Permission } from "@/model/generated/graphql";
import { fetchCurrentActor, login } from "@/services/AuthService";
import router from "@/router";
import { useLocalStorage } from "@vueuse/core";

export { useCart } from "@/stores/cart";
export { usePreferences } from "@/stores/preferences"
export { useToasts } from "@/stores/toasts"
export { useDialog } from "@/stores/dialog"
export { useTransactions } from "@/stores/transactions";

export const useAuth = defineStore({
    id: 'auth',
    state: () => {
        return {
            actor: undefined as Omit<Credentials['user'], '__typename'> | undefined,
            token: useLocalStorage("auth", undefined as Credentials['token'] | undefined),
            permissions: [] as Credentials['permissions'],
        }
    },
    actions: {
        async login (data: MutationLoginArgs) {
            return await login(data).then(({state, result}) => {
                if (state === 'Success') {
                    this.actor = result.user
                    this.token = result.token
                    this.permissions = result.permissions

                    const $toast = useToasts();
                    $toast.success($t("page.loginFlow.loginSuccessfulMessage"));

                }
            })
        },
        async fetchCurrentActor() {
            const { user, permissions } = await fetchCurrentActor();
            console.log(user, permissions);
            this.actor = user ?? undefined;
            this.permissions = permissions
        },
        async logout () {
            this.token = undefined;
            this.actor = undefined;
            this.permissions = [];
            await this.fetchCurrentActor();
            router.push("/");
            const $toast = useToasts();
            $toast.success($t("page.loginFlow.logoutSuccessfulMessage"));
        },
        async user() {
            if (this.permissions.length === 0) {
                await fetchCurrentActor();
            }
            return {
                actor: this.actor,
                token: this.token,
                permissions: this.permissions
            }
        },
        hasPermission(permission: Permission) {
            console.log(permission)
            return this.permissions?.includes(permission) ?? false
        }
    },

})

import type { Printer } from "@/model/generated/graphql";
import { useToasts } from ".";
import { useCart } from ".";
import { usePreferences } from ".";
import { useTransactions } from "@/stores/transactions";
import { $t } from "@/i18n";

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

export const useStores = () => ({
    $auth: useAuth(),
    $accounting: useAccounting(),
    $cart: useCart(),
    $preferences: usePreferences(),
    $transactions: useTransactions(),
})