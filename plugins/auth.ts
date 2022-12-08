// TODO use nuxt auth module when available

import { navigateTo, useRuntimeConfig } from "#app";
import { Permission, User } from "~/models/User";
import { useMutation } from "@vue/apollo-composable";
import gql from "graphql-tag";
import { FetchResult } from "@apollo/client/core";
import { secondsInADay } from "~/config/constants";
import { Mutation } from "~/gql/generated/graphql";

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

  const handleLogin = (res: FetchResult<Mutation>) => {
    const data = res.data.login;

    if (data.__typename == "Credentials") {
      const token = data.token;
      nuxtApp.$apolloHelpers.onLogin(token);
      user.value = data.user;
      nuxtApp.$toast.success("Angemeldet");
      navigateTo({ path: "/" });
      return;
    }
    nuxtApp.$toast.error(data.errorCode + " - " + data.msg);
  };

  const logout = () => {
    $apolloHelpers.onLogout();
    user.value = null;
    nuxtApp.$toast.success("Abgemeldet");
  };

  const useLoginMutation = () =>
    useMutation<Mutation, { username: string; password: string }>(gql`
      mutation login($username: String!, $password: String!) {
        login(username: $username, password: $password) {
          __typename
          ... on Credentials {
            token
            user {
              displayName
              permissions
              username
            }
          }
          ... on GeneralError {
            errorCode
            msg
          }
        }
      }
    `);

  return {
    provide: {
      auth: { handleLogin, logout, user, hasPermission },
    },
  };
});
