import { $t } from "@/i18n";
import type {
  Credentials,
  MutationLoginArgs,
  Permission,
} from "@/model/generated/graphql";
import router from "@/router";
import { fetchCurrentActor, login } from "@/services/AuthService";
import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import { useToasts } from "./toasts";

export const useAuth = defineStore({
  id: "auth",
  state: () => {
    return {
      data: {
        actor: undefined as Omit<Credentials["user"], "__typename"> | undefined,
        token: useLocalStorage(
          "auth",
          undefined as Credentials["token"] | undefined,
        ),
        permissions: [] as Credentials["permissions"],
      },
    };
  },
  getters: {
    actor: ({ data: { actor } }) => actor,
    token: ({ data: { token } }) => token,
    permissions: ({ data: { permissions } }) => permissions,
    isAuthenticated: ({ data: { token } }) => token !== undefined,
  },
  actions: {
    async login(data: MutationLoginArgs) {
      return await login(data).then(({ state, result }) => {
        if (state === "Success") {
          this.data.actor = result.user;
          this.data.token = result.token;
          this.data.permissions = result.permissions;

          const $toast = useToasts();
          $toast.success($t("page.loginFlow.loginSuccessfulMessage"));
        }
      });
    },
    async fetchCurrentActor() {
      const { user, permissions } = await fetchCurrentActor();
      this.data.actor = user ?? undefined;
      this.data.permissions = permissions;
    },
    async logout() {
      this.data.token = undefined;
      this.data.actor = undefined;
      this.data.permissions = [];
      await this.fetchCurrentActor();
      router.push({ force: true, path: "/", replace: true });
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
        permissions: this.permissions,
      };
    },
    hasPermission(permission: Permission) {
      return this.permissions?.includes(permission) ?? false;
    },
    hasAnyPermission(...permissions: Permission[]) {
      if (this.permissions === undefined) {
        return false;
      }
      return permissions.reduce((acc, perm) => acc || this.permissions!.includes(perm), false);
    }
  },
});
