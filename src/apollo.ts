import possibleTypes from "@/model/generated/possibleTypes";
import { useAuth } from "@/stores/auth";
import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from "@apollo/client/core";
import { SetContextLink } from "@apollo/client/link/context";
import UploadHttpLink from "apollo-upload-client/UploadHttpLink.mjs";
import { OperationTypeNode } from "graphql";

const uri = () =>
  import.meta.env.VITE_BACKEND_URL ?? "https://api.exams.fsmi.org";
const cache = new InMemoryCache({
  possibleTypes: possibleTypes.possibleTypes,
});
const uploadLink = new UploadHttpLink({
  uri,
});
const httpLink = new HttpLink({ uri });
const authLink = new SetContextLink((prevContext) => {
  const token = useAuth().token;
  return {
    headers: {
      ...prevContext.headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

const link = ApolloLink.split(
  (operation) => operation.operationType === OperationTypeNode.SUBSCRIPTION,
  httpLink,
  uploadLink,
);

export const apolloClient = new ApolloClient({
  cache,
  // @ts-ignore httpLink does not implement the same ApolloLink interface (versions need to be adjusted to be compatible)
  link: authLink.concat(link),
});
