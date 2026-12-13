import { apolloClient } from "@/apollo";
import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import type {
  BasicUser,
  Credentials,
  GeneralError,
  MutationLoginArgs,
  User,
} from "@/model/generated/graphql";
import { useToasts } from "@/stores/toasts";
import { useMutation } from "@/utils/Apollo";
import type { Result } from "@/utils/Result";
import { provideApolloClient, useApolloClient } from "@vue/apollo-composable";

const loginMutation = useMutation(
  graphql(`
    mutation login(
      $username: String!
      $password: String!
      $provider: AuthProviderId!
    ) {
      login(username: $username, password: $password, provider: $provider) {
        __typename
        ... on Credentials {
          token
          permissions
          user {
            __typename
            identifier
            role
            ... on User {
              displayName
              username
              userSpecificData {
                key
                value
              }
            }
          }
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `),
);

const currentActorQuery = graphql(`
  query getCurrentActor {
    __typename
    me {
      user {
        identifier
        role
        ... on User {
          displayName
          username
          userSpecificData {
            key
            value
          }
        }
      }
      permissions
    }
  }
`);

export const fetchCurrentActor = async () =>
  (
    await provideApolloClient(apolloClient)(() =>
      useApolloClient().resolveClient(),
    ).query({
      query: currentActorQuery,
    })
  ).data.me;

export type LoginInformation = Pick<Credentials, "permissions" | "token"> & {
  user: User | BasicUser;
};
export const login: (
  data: MutationLoginArgs,
) => Promise<Result<LoginInformation, GeneralError | string>> = (
  data: MutationLoginArgs,
) => {
  return loginMutation.mutate(data).then((result) => {
    const $toast = useToasts();
    if (!result || !result.data) {
      $toast.error($t("page.loginFlow.serverUnreachableMessage"));
      return Promise.reject({
        state: "Error",
        result: $t("page.loginFlow.serverUnreachableMessage"),
      });
    }
    const data = result.data.login;
    if (data.__typename === "Credentials") {
      return Promise.resolve({
        state: "Success",
        result: {
          permissions: data.permissions,
          token: data.token,
          user: {
            ...data.user,
          },
        } as LoginInformation,
      });
    } else {
      $toast.error(data.errorCode + " - " + data.msg);
      return Promise.reject({
        state: "Error",
        result: data.errorCode + " - " + data.msg,
      });
    }
  });
};
