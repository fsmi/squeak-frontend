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
