import { useAuth } from "@/stores/auth";
import { ApolloClient, InMemoryCache } from "@apollo/client/core";
import { setContext } from "@apollo/client/link/context";
import { createApolloProvider } from "@vue/apollo-option";
import createUploadLink from "apollo-upload-client/createUploadLink.mjs";
const cache = new InMemoryCache();
const httpLink = createUploadLink({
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
  // @ts-ignore httpLink does not implement the same ApolloLink interface (versions need to be adjusted to be compatible)
  link: authLink.concat(httpLink),
  credentials: "include",
});

export const apolloProvider = createApolloProvider({
  defaultClient: apolloClient,
});
