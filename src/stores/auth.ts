import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  UserRoles,
  type AuthProviderInfo,
  type BasicUser,
  type Credentials,
  type MutationLoginArgs,
  type User,
} from "@/model/generated/graphql";
import router from "@/router";
import { fetchCurrentActor, login } from "@/services/AuthService";
import { useQuery } from "@/utils/Apollo";
import { useQueryResult } from "@/utils/ResultWrapper";
import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import { computed, ref, type ComputedRef } from "vue";
import { usePreferences } from "./preferences";
import { useToasts } from "./toasts";

const TAG = "AuthStore";

export const useAuth = defineStore("auth", () => {
  const state = {
    token: useLocalStorage(
      "auth",
      undefined as Credentials["token"] | undefined,
    ),
    actor: ref(undefined as BasicUser | User | undefined),
    permissions: ref([] as Credentials["permissions"]),
  };

  const authProviderQuery = useQuery(
    graphql(`
      query allAuthProviders {
        authProviders {
          flowType
          id
        }
      }
    `),
  );

  const providers = ref<AuthProviderInfo[]>([]);
  useQueryResult(authProviderQuery, (result) => {
    if (result.authProviders !== undefined) {
      providers.value = result.authProviders;
    }
  });

  // actions
  async function _login(data: MutationLoginArgs) {
    return await login(data).then((response) => {
      if (response.state === "Success") {
        const result = response.result;
        state.actor.value = result.user;
        state.token.value = result.token;
        state.permissions.value = result.permissions;

        info(TAG, `login`);
        debug(TAG, `Successfully logged in as user`, {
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
    debug(TAG, `Fetched current user`, {
      permissions: permissions,
      user,
    });
  }
  async function logout() {
    state.token.value = undefined;
    state.actor.value = undefined;
    state.permissions.value = [];
    info(TAG, `logout`);
    await _fetchCurrentActor();
    router.push({ force: true, path: "/", replace: true });
    // TODO: temporary fix
    // forces a reload and therefore resets ui according to permissions
    // UI does not recover if one opens squeak and is already authenticated.
    window.location.reload();
    // const $toast = useToasts();
    // $toast.success($t("page.loginFlow.logoutSuccessfulMessage"));
  }
  async function user() {
    if (state.permissions.value.length === 0) {
      await fetchCurrentActor();
    }
    return {
      ...state,
    };
  }
  async function allPermissions() {
    if (state.permissions.value.length === 0) {
      await fetchCurrentActor();
    }
    return state.permissions.value;
  }

  /**
   * Checks if the current actor has the required permission.
   * This will log the permission check, so helpful for debugging.
   * BUT:
   *   Do not use this method in a v-if or any comparable situation where vue MUST poll to obtain the current value.
   *   If you want to have a v-if permission check on a single permission, either create a ref yourself and update it accordingly
   *   OR use the useAuth()[permission] getter.
   */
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
    hasAnyPermission,
  };

  // getters
  const actor = computed(() => state.actor.value);
  const token = computed(() => state.token.value);
  const permissions = computed(() => state.permissions.value);
  const isAuthenticated = computed(() => state.token.value !== undefined);
  const isUser = computed(() => state.actor.value?.role === UserRoles.User);
  const isCustomer = computed(
    () => state.actor.value?.role === UserRoles.Customer,
  );

  // getters for permissions
  // These are an alternative to the hasPermission action as:
  //   - they are computed, always up-to-date
  //   - they are refs and not actions, therefore vue should not poll them periodically in a v-if
  // BUT:
  //   Any access will not be logged. If an access log is helpful for debugging, use hasPermission.
  const permissionGetters = Object.values(Permission)
    .map((p) => ({
      permission: p,
      getter: computed(() => permissions.value.includes(p)),
    }))
    .reduce(
      (acc, { permission, getter }) => {
        acc[permission] = getter;
        return acc;
      },
      {} as { [permission in Permission]: ComputedRef<boolean> },
    );

  const displayName = computed(() => {
    const pref = usePreferences()["user.username.value"];
    if (actor.value === undefined || !("displayName" in actor.value)) {
      return undefined;
    }
    if (pref === "fullName") {
      return actor.value?.displayName;
    } else if (pref === "firstName") {
      const firstWhitespace = (actor.value?.displayName ?? "")
        .trim()
        ?.indexOf(" ");
      if (firstWhitespace > 0) {
        return actor.value?.displayName.substring(0, firstWhitespace);
      }
      return actor.value?.displayName;
    } else {
      return actor.value?.username;
    }
  });

  const getters = {
    actor,
    providers,
    token,
    permissions,
    isAuthenticated,
    isUser,
    isCustomer,
    displayName,
    ...permissionGetters,
  };

  return { ...state, ...actions, ...getters };
});
