// TODO use nuxt auth module when available

import { navigateTo, useRuntimeConfig } from "#app";
import { FetchResult } from "@apollo/client/core";
import { secondsInADay } from "~/config/constants";
import { LoginMutation } from "~/model/generated/graphql";
import { User, Permission } from "~/model/generated/graphql";

export default defineNuxtPlugin((nuxtApp) => {
  const user = useCookie<User | null>("userData", {
    maxAge: secondsInADay * useRuntimeConfig().daysAuthCookieValid,
  });

  const hasPermission = (permission: Permission) =>
    user.value?.permissions?.includes(permission);

  const handleLogin = (res: FetchResult<LoginMutation>) => {
    const data = res.data?.login;

    if (!data) {
      nuxtApp.$toast.error("Server could not be reached.");
    } else if (data.__typename === "Credentials") {
      const token = data.token;
      nuxtApp.$apolloHelpers.onLogin(token);
      user.value = data.user as User;
      nuxtApp.$toast.success("Angemeldet");
      navigateTo({ path: "/" });
    } else {
      nuxtApp.$toast.error(data.errorCode + " - " + data.msg);
    }
  };

  const logout = () => {
    nuxtApp.$apolloHelpers.onLogout();
    user.value = null;
    nuxtApp.$toast.success("Abgemeldet");
  };

  return {
    provide: {
      auth: { handleLogin, logout, user, hasPermission },
    },
  };
});
