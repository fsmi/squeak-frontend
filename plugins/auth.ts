// TODO use nuxt auth module when available
import { navigateTo, useRuntimeConfig } from "#app";
import { FetchResult } from "@apollo/client/core";
import { secondsInADay } from "~/config/constants";
import { Actor, LoginMutation, Permission } from "~/model/generated/graphql";

export default defineNuxtPlugin((nuxtApp) => {
  const actor = useCookie<Omit<Actor, "__typename"> | null>("userData", {
    maxAge: secondsInADay * useRuntimeConfig().daysAuthCookieValid,
  });

  const hasPermission = (permission: Permission) =>
    actor.value?.permissions?.includes(permission);

  const handleLogin = (res: FetchResult<LoginMutation>) => {
    const data = res.data?.login;

    if (!data) {
      nuxtApp.$toast.error(
        nuxtApp.$t("page.loginFlow.serverUnreachableMessage")
      );
    } else if (data.__typename === "Credentials") {
      const token = data.token;
      nuxtApp.$apolloHelpers.onLogin(token);
      actor.value = { user: data.user, permissions: data.permissions };
      nuxtApp.$toast.success(
        nuxtApp.$t("page.loginFlow.loginSuccessfulMessage")
      );
      navigateTo({ path: "/" });
    } else {
      nuxtApp.$toast.error(data.errorCode + " - " + data.msg);
    }
  };

  const logout = () => {
    nuxtApp.$apolloHelpers.onLogout();
    actor.value = null;
    nuxtApp.$toast.success(
      nuxtApp.$t("page.loginFlow.logoutSuccessfulMessage")
    );
  };

  return {
    provide: {
      auth: { handleLogin, logout, actor, hasPermission },
    },
  };
});
