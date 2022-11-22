// TODO use nuxt auth module when available

import { navigateTo, useRuntimeConfig } from "#app";
import { Credentials, Permission, User } from "~/models/User";
import { FetchResult } from "@apollo/client/core";
import { secondsInADay } from "~/config/constants";

export default defineNuxtPlugin((nuxtApp) => {
  const user = useCookie<User | null>("userData", {
    maxAge: secondsInADay * useRuntimeConfig().daysAuthCookieValid,
  });

  const hasPermission = (permission: Permission) =>
    user.value?.permissions?.includes(permission);

  const logout = () => {
    nuxtApp.$apolloHelpers.onLogout();
    user.value = null;
    nuxtApp.$toast.success("Abgemeldet");
  };

  const handleLogin = (res) => {
    function instanceOfCredentials(object: any): object is Credentials {
      return object.__typename === "Credentials";
    }

    const data = res.data.login;

    if (instanceOfCredentials(data)) {
      const token = data.token;
      nuxtApp.$apolloHelpers.onLogin(token);
      user.value = data.user;
      nuxtApp.$toast.success("Angemeldet");
      navigateTo({ path: "/" });
      return;
    }
    nuxtApp.$toast.error(data.errorCode + " - " + data.msg);
  };

  return {
    provide: {
      auth: { handleLogin, logout, user, hasPermission },
    },
  };
});
