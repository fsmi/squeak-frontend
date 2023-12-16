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

import { createApolloProvider } from '@vue/apollo-option';
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client/core'
import { setContext } from '@apollo/client/link/context';
import { ApolloClients, DefaultApolloClient, provideApolloClient, provideApolloClients, useApolloClient, } from '@vue/apollo-composable'
import { useAuth } from './stores'
import { useCookies } from '@vueuse/integrations/useCookies';

const cache = new InMemoryCache()
const httpLink = createHttpLink({
  uri: () => import.meta.env.VITE_BACKEND_URL ?? "https://api.squeak-test.fsmi.uni-karlsruhe.de/",
})
// const authLink = setContext((_, { headers}) => {
//   const token = useAuth().token
//   return {
//     headers: {
//       ...headers,
//       authorization: token ? `Bearer ${token}` : ''
//     }
//   }
// })

const cookie = useCookies(['auth']);
export const setAuthCookie = (token: string) => {
  console.log("setting cookie", token)
  cookie.set('apolloClient.default', token)
}

export const apolloClient = new ApolloClient({
  cache,
  link: httpLink,
  credentials: 'include'
  // link: authLink.concat(httpLink)
})

export const apolloProvider = createApolloProvider({
  defaultClient: apolloClient
})