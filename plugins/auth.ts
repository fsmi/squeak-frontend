// TODO use nuxt auth module when available

import { navigateTo, useRuntimeConfig } from "#app";
import { Permission, User } from "~/models/User";
import { FetchResult } from "@apollo/client/core";
import { secondsInADay } from "~/config/constants";
import { LoginMutation, useLoginMutation } from "~/gql/generated/graphql";

export default defineNuxtPlugin((nuxtApp) => {
  const user = useCookie<User | null>("userData", {
    maxAge: secondsInADay * useRuntimeConfig().daysAuthCookieValid,
  });

  const hasPermission = (permission: Permission) =>
    user.value?.permissions?.includes(permission);

  const loginWith = (username: string, password: string) => {
    const query = useLoginMutation({
      variables: { password, username }
    });
    query.onDone(handleLogin);
    return query;
  };

  const handleLogin = (res: FetchResult<LoginMutation>) => {
    const data = res.data?.login;

    if (!data) {
      nuxtApp.$toast.error("Server could not be reached.");
    } else if (data.__typename == "Credentials") {
      const token = data.token;
      nuxtApp.$apolloHelpers.onLogin(token);
      user.value = data.user;
      nuxtApp.$toast.success("Angemeldet");
      navigateTo({ path: "/" });
      return;
    } else {
      nuxtApp.$toast.error(data.errorCode + " - " + data.msg);
    }
  };

  const logout = () => {
    $apolloHelpers.onLogout();
    user.value = null;
    nuxtApp.$toast.success("Abgemeldet");
  };

  return {
    provide: {
      auth: { handleLogin, logout, user, hasPermission },
    },
  };
});
