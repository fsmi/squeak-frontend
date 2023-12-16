import { defineStore } from "pinia";
import { Cart } from "@/utils/cart/cart";
import { Accounting } from "@/utils/Accounting";
import { PreferenceManager } from "@/utils/Preferences";
import type { Credentials, MutationLoginArgs } from "@/model/generated/graphql";
import { fetchCurrentActor, login } from "@/services/authService";
import { useCookies } from "@vueuse/integrations/useCookies";
import { setAuthCookie } from "./apollo";


export const useCartStore = defineStore({
  id: 'cart',
  state: () => ({
      cart: new Cart(),
      accounting: Accounting.instance(),
      transactions: undefined
  })
})

export const usePreferences = defineStore({
  id: 'preferences',
  state: () => ({
    preferences: new PreferenceManager()
  })
})

export const useAuth = defineStore({
    id: 'auth',
    state: () => {
        return {
            actor: undefined as Omit<Credentials['user'], '__typename'> | undefined,
            token: undefined as Credentials['token'] | undefined,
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
                    setAuthCookie(result.token)
                }
            })
        },
        async fetchCurrentActor() {
            const { user, permissions } = await fetchCurrentActor();
            
            this.actor = user ?? undefined;
            this.permissions = permissions
        }
    }

})