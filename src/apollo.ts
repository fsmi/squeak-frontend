// import { defineNuxtPlugin } from "#app";
// import type { ErrorResponse } from "@nuxtjs/apollo";

// export default defineNuxtPlugin((nuxtApp) => {
//   // @ts-ignore: The hook does not get registered properly and therefore is not in the allowed RuntimeNuxtHooks
//   nuxtApp.hook("apollo:error", (error: ErrorResponse) => {
//     const { $toast } = useNuxtApp();
//     console.error(error.graphQLErrors);
//     error.graphQLErrors?.forEach((err) => $toast.error(err.message));
//   });
// });

import { useAuth } from "@/stores/auth";
import {
  ApolloClient,
  InMemoryCache,
  createHttpLink,
} from "@apollo/client/core";
import { setContext } from "@apollo/client/link/context";
import { createApolloProvider } from "@vue/apollo-option";
const cache = new InMemoryCache();
const httpLink = createHttpLink({
  uri: () =>
    import.meta.env.VITE_BACKEND_URL ??
    "https://api.squeak-test.fsmi.uni-karlsruhe.de/",
});
const authLink = setContext((_, { headers }) => {
  const token = useAuth().token;
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

export const apolloClient = new ApolloClient({
  cache,
  link: authLink.concat(httpLink),
  credentials: "include",
});

export const apolloProvider = createApolloProvider({
  defaultClient: apolloClient,
});
