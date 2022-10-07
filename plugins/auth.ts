// TODO use nuxt auth module when available

import { navigateTo, useRuntimeConfig } from "#app";
import { Credentials, Permission, User } from "~/models/User";
import { useMutation } from "@vue/apollo-composable";
import gql from "graphql-tag";
import { GeneralError } from "~/models/Error";
import { FetchResult } from "@apollo/client/core";
import { secondsInADay } from "~/config/constants";

export default defineNuxtPlugin((nuxtApp) => {
  const { $apolloHelpers } = useNuxtApp();

  const user = useCookie<User | null>("userData", {
    maxAge: secondsInADay * useRuntimeConfig().daysAuthCookieValid,
  });

  const hasPermission = (permission: Permission) =>
    user.value?.permissions?.includes(permission);

  const loginWith = () => {
    const query = useLoginMutation();
    query.onDone(handleLogin);
    return query;
  };

  const handleLogin = (res: FetchResult<loginQueryReturnType>) => {
    function instanceOfCredentials(object: any): object is Credentials {
      return object.__typename === "Credentials";
    }

    const data = res.data.login;

    if (instanceOfCredentials(data)) {
      const token = data.token;
      $apolloHelpers.onLogin(token);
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

  type loginQueryReturnType = {
    login:
      | (Credentials & { __typename: string })
      | (GeneralError & { __typename: string });
  };

  const useLoginMutation = () =>
    useMutation<
      loginQueryReturnType,
      { username: string; password: string }
    >(gql`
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
      auth: { login: loginWith, logout, user, hasPermission },
    },
  };
});
