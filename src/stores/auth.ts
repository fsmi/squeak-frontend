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

const TAG = "AuthStore";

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

          info(TAG, `login: ${result.user.username}`);
          debug(TAG, `Successfully logged in as user ${result.user.username}`, {
            user: result.user,
            permissions: result.permissions,
          });

          const $toast = useToasts();
          $toast.success($t("page.loginFlow.loginSuccessfulMessage"));
        } else {
          error(TAG, "Could not login", { cause: result });
        }
      });
    },
    async fetchCurrentActor() {
      const { user, permissions } = await fetchCurrentActor();
      this.data.actor = user ?? undefined;
      this.data.permissions = permissions;
      debug(TAG, `Fetched current user ${user?.displayName}`, {
        permissions: permissions,
      });
    },
    async logout() {
      this.data.token = undefined;
      this.data.actor = undefined;
      this.data.permissions = [];
      info(TAG, `logout`);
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
    async allPermissions() {
      if (this.permissions.length === 0) {
        await fetchCurrentActor();
      }
      return this.permissions;
    },
    hasPermission(permission: Permission) {
      const permit = this.permissions?.includes(permission) ?? false;
      debug(TAG, `Permission: ${permission}, granted: ${permit}`, {
        permissions: this.permissions,
      });
      return permit;
    },
    hasAnyPermission(...permissions: Permission[]) {
      if (this.permissions === undefined) {
        return false;
      }
      const permit = permissions.reduce(
        (acc, perm) => acc || this.permissions!.includes(perm),
        false,
      );
      debug(TAG, `Permissions: ${permissions}, granted: ${permit}`, {
        permissions: this.permissions,
      });
      return permit;
    },
  },
});
