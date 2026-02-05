import { $t } from "@/i18n";
import {
  Permission,
  type Credentials,
  type MutationLoginArgs,
} from "@/model/generated/graphql";
import router from "@/router";
import { fetchCurrentActor, login } from "@/services/AuthService";
import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import { useToasts } from "./toasts";
import { computed, ref, type ComputedRef } from "vue";

const TAG = "AuthStore";

export const useAuth = defineStore("auth", () => {
  const state = {
    token: useLocalStorage(
      "auth",
      undefined as Credentials["token"] | undefined,
    ),
    actor: ref(undefined as Omit<Credentials["user"], "__typename"> | undefined),
    permissions: ref([] as Credentials["permissions"]),
  }

  // actions
  async function _login(data: MutationLoginArgs) {
    return await login(data).then((response) => {
      if (response.state === "Success") {
        const result = response.result
        state.actor.value = result.user;
        state.token.value = result.token;
        state.permissions.value = result.permissions;

        info(TAG, `login: ${result.user.username}`);
        debug(TAG, `Successfully logged in as user ${result.user.username}`, {
          user: result.user,
          permissions: result.permissions,
        });

        const $toast = useToasts();
        $toast.success($t("page.loginFlow.loginSuccessfulMessage"));
      } else {
        error(TAG, "Could not login", { cause: response.result });
      }
    });
  }
  async function _fetchCurrentActor() {
    const { user, permissions } = await fetchCurrentActor();
    state.actor.value = user ?? undefined;
    state.permissions.value = permissions;
    debug(TAG, `Fetched current user ${user?.displayName}`, {
      permissions: permissions,
    });
  }
  async function logout() {
    state.token.value = undefined;
    state.actor.value = undefined;
    state.permissions.value = [];
    info(TAG, `logout`);
    await _fetchCurrentActor();
    router.push({ force: true, path: "/", replace: true });
    const $toast = useToasts();
    $toast.success($t("page.loginFlow.logoutSuccessfulMessage"));
  }
  async function user() {
    if (state.permissions.value.length === 0) {
      await fetchCurrentActor();
    }
    return {
      ...state
    };
  }
  async function allPermissions() {
    if (state.permissions.value.length === 0) {
      await fetchCurrentActor();
    }
    return state.permissions.value;
  }
  function hasPermission(permission: Permission) {
    const permit = state.permissions.value?.includes(permission) ?? false;
    debug(TAG, `Permission: ${permission}, granted: ${permit}`, {
      permissions: state.permissions,
    });
    return permit;
  }
  function hasAnyPermission(...permissions: Permission[]) {
    if (state.permissions === undefined) {
      return false;
    }
    const permit = permissions.reduce(
      (acc, perm) => acc || state.permissions.value.includes(perm),
      false,
    );
    debug(TAG, `Permissions: ${permissions}, granted: ${permit}`, {
      permissions: state.permissions,
    });
    return permit;
  }

  const actions = {
    fetchCurrentActor: _fetchCurrentActor,
    login: _login,
    logout,
    user,
    allPermissions,
    hasPermission,
    hasAnyPermission
  }

  // getters
  const actor = computed(() => state.actor.value)
  const token = computed(() => state.token.value)
  const permissions = computed(() => state.permissions.value)
  const isAuthenticated = computed(() => state.token !== undefined)

  // getters for permissions
  const permissionGetters = Object.values(Permission).map(
    (p) => ({ permission: p, getter: computed(() => permissions.value.includes(p)) })
  ).reduce((acc, { permission, getter }) => {
    acc[permission] = getter;
    return acc
  }, {} as {[permission in Permission]: ComputedRef<boolean>})

  const getters = { 
    actor,
    token,
    permissions,
    isAuthenticated,
    ...permissionGetters
   }

  return { ...state, ...actions, ...getters };
})
