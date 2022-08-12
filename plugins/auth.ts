// TODO use nuxt auth module when available

import {useState} from "#app";
import {Credentials, User} from "~/models/User";
import {useMutation} from "@vue/apollo-composable";
import gql from "graphql-tag";
import {GeneralError} from "~/models/Error";
import {FetchResult} from "@apollo/client/core";

export default defineNuxtPlugin((nuxtApp) => {
  const {$apolloHelpers} = useNuxtApp();
  const useUser = () => useState<User | null>("userData", () => null);

  const hasPermission = (permission: string) =>
    useUser().value.permissions?.includes(permission);

  const loginWith = () => {
    const query = useLoginMutation();
    return query;
  };

  const handleLogin = (res:FetchResult<{login:(Credentials & { __typename: string })
    | (GeneralError & { __typename: string })}>) => {
    function instanceOfCredentials(object: any): object is Credentials {
      return object.__typename === "Credentials";
    }
    const data = res.data.login

    //TODO remove mock after backend connection
    useUser().value = {
      permissions: [],
      username: "mockUser",
      displayName: "Mock User"
    }
    if(useUser().value){return;}
    //remove end


    if (instanceOfCredentials(data)) {
      const token = data.token;
      $apolloHelpers.onLogin(token);
      useUser().value = data.user;
      return
    }
    throw new Error(data.errorCode + ' - ' + data.msg)
  }

  const logout = () => {
    $apolloHelpers.onLogout();
    useUser().value = null;
  };

  const useLoginMutation = () => {
    return useMutation< {login:(Credentials & { __typename: string })
      | (GeneralError & { __typename: string })},
      { username: string; password: string }>(gql`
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
      auth: {login: loginWith, logout, user: useUser, hasPermission, handleLogin},
    },
  };
});
