// TODO use nuxt auth module when available
import { navigateTo, useRuntimeConfig } from "#app";
import { useLocalePath } from "#i18n";
import { type FetchResult } from "@apollo/client/core";
import { useApolloClient } from "@vue/apollo-composable";
import { secondsInADay } from "~/config/constants";
import { graphql } from "~/model/generated";
import {
  Permission,
  type Actor,
  type LoginMutation,
} from "~/model/generated/graphql";

export default defineNuxtPlugin((nuxtApp) => {
  // $t is not available in this context, so we have to access it through $i18n.
  // https://stackoverflow.com/a/57749219
  // https://nuxt.com/docs/guide/directory-structure/plugins#typing-plugins
  const $t = useNuxtApp().$i18n.t;

  const actor = markRaw(useCookie<Omit<Actor, "__typename">>("userData", {
    maxAge: secondsInADay * useRuntimeConfig().public.daysAuthCookieValid,
  }));

  const hasPermission = (permission: Permission) =>
    actor.value?.permissions?.includes(permission);

  const handleLogin = (res: FetchResult<LoginMutation>): Promise<void> => {
    const data = res.data?.login;
    const { $toast } = useNuxtApp();
    if (!data) {
      $toast.error($t("page.loginFlow.serverUnreachableMessage"));
      return Promise.reject();
    } else if (data.__typename === "Credentials") {
      const token = data.token;
      useApollo().onLogin(token);
      actor.value = { user: data.user, permissions: data.permissions };
      $toast.success($t("page.loginFlow.loginSuccessfulMessage"));
      return Promise.resolve();
    } else {
      $toast.error(data.errorCode + " - " + data.msg);
      return Promise.reject();
    }
  };
  const localePath = useLocalePath();
  const logout = async () => {
    const { $toast, $transactions } = useNuxtApp();
    $transactions.clearTransactions();
    await useApollo().onLogout();
    actor.value = await fetchDefaultActor();
    $toast.success($t("page.loginFlow.logoutSuccessfulMessage"));
    navigateTo(localePath("/"));
  };

  const fetchDefaultActor = async () =>
    (
      await useApolloClient()
        .resolveClient()
        .query({
          query: graphql(`
            query getCurrentActor {
              __typename
              me {
                user {
                  displayName
                  username
                }
                permissions
              }
            }
          `),
        })
    ).data.me;

  nuxtApp.hook("app:beforeMount", async () => {
    if (actor.value !== undefined) {
      return;
    }
    actor.value = await fetchDefaultActor();
  });

  return {
    provide: {
      auth: { handleLogin, logout, actor, hasPermission },
      hasPermission,
    },
  };
});
