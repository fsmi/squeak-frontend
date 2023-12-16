import { graphql } from "@/model/generated";
import type { Credentials, GeneralError, LoginMutation, MutationLoginArgs } from "@/model/generated/graphql";
import type { Result } from "@/utils/Result";
import { provideApolloClient, useApolloClient, useMutation } from "@vue/apollo-composable";
import type { DeepPick } from "@/utils/DeepPick";
import { useI18n } from "vue-i18n";
import { apolloClient } from "@/apollo";

const loginMutation = provideApolloClient(apolloClient)(() => 
useMutation(
  graphql(`
    mutation login($username: String!, $password: String!) {
      login(username: $username, password: $password) {
        __typename
        ... on Credentials {
          token
          permissions
          user {
            displayName
            username
          }
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `),
));

const currentActorQuery = graphql(`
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
`);

export const fetchCurrentActor = async () => (
  await provideApolloClient(apolloClient)(() => 
    useApolloClient()
    .resolveClient())
    .query({
      query: currentActorQuery,
    })
).data.me;

export type LoginInformation = DeepPick<Credentials, 'permissions' | 'token' | 'user.username' | 'user.displayName'>
export const login: (data: MutationLoginArgs) => Promise<Result<LoginInformation, GeneralError | string>>
= (data: MutationLoginArgs) => {
  return loginMutation.mutate(data).then((result) => {
    if (!result || !result.data) {
      // $toast.error($t("page.loginFlow.serverUnreachableMessage"));
      const { t: $t } = useI18n();
      return Promise.reject({
        state: 'Error',
        result: $t("page.loginFlow.serverUnreachableMessage")
      });
    }
    const data = result.data.login;
    if (data.__typename === "Credentials") {
      return Promise.resolve({
        state: 'Success',
        result: {
          permissions: data.permissions,
          token: data.token,
          user: {
            displayName: data.user.displayName,
            username: data.user.username
          }
        }
      })
      // Promise.resolve(data)
      // const token = data.token;
      // useApolloClient.client.onLogin(token);
      // actor.value = { user: data.user, permissions: data.permissions };
      // $toast.success($t("page.loginFlow.loginSuccessfulMessage"));
    } else {
      // $toast.error(data.errorCode + " - " + data.msg);
      return Promise.reject({
        state: 'Error',
        result: data.errorCode + " - " + data.msg
      });
    }
  })
};

// export default defineNuxtPlugin((nuxtApp) => {
//     // $t is not available in this context, so we have to access it through $i18n.
//     // https://stackoverflow.com/a/57749219
//     // https://nuxt.com/docs/guide/directory-structure/plugins#typing-plugins
//     const $t = useNuxtApp().$i18n.t;
  
//     const actor = useCookie<Omit<Actor, "__typename">>("userData", {
//       maxAge: secondsInADay * useRuntimeConfig().public.daysAuthCookieValid,
//     });
  
//     const hasPermission = (permission: Permission) =>
//       actor.value?.permissions?.includes(permission);
  

//     const localePath = useLocalePath();
//     const logout = async () => {
//       const { $toast, $transactions } = useNuxtApp();
//       $transactions.clearTransactions();
//       await useApollo().onLogout();
//       actor.value = await fetchDefaultActor();
//       $toast.success($t("page.loginFlow.logoutSuccessfulMessage"));
//       navigateTo(localePath("/"));
//     };
  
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
  
//     nuxtApp.hook("app:beforeMount", async () => {
//       if (actor.value !== undefined) {
//         return;
//       }
//       actor.value = await fetchDefaultActor();
//     });
  
//     return {
//       provide: {
//         auth: { handleLogin, logout, actor, hasPermission },
//         hasPermission,
//       },
//     };
//   });
  