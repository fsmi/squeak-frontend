// TODO use nuxt auth module when available

import { useState } from "#app";
import { Credentials, User } from "~/models/User";
import { useMutation } from "@vue/apollo-composable";
import gql from "graphql-tag";
import { GeneralError } from "~/models/Error";

export default defineNuxtPlugin((nuxtApp) => {
  const { $apolloHelpers } = useNuxtApp();
  const useUser = () => useState<User | null>("userData", () => null);

  const isLogin = useUser().value !== null;

  const hasPermission = (permission: string) =>
    useUser().value.permissions?.includes(permission);

  const loginWith = () => {
    const query = useLoginMutation();

    function instanceOfCredentials(object: any): object is Credentials {
      return object.__typename === "Credentials";
    }

    query.onDone((res) => {
      if (instanceOfCredentials(res.data)) {
        const token = res.data.token;
        $apolloHelpers.onLogin(token);
        useUser().value = res.data.user;
      }
    });
    return query;
  };

  const logout = () => {
    $apolloHelpers.onLogout();
    useUser().value = null;
  };

  const useLoginMutation = () => {
    return useMutation<
      | (Credentials & { __typename: string })
      | (GeneralError & { __typename: string }),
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
  };

  return {
    provide: {
      auth: { login: loginWith, logout, user: useUser, hasPermission, isLogin },
    },
  };
});
