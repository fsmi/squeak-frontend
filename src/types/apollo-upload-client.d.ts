declare module "apollo-upload-client/UploadHttpLink.mjs" {
  import { ApolloLink } from "@apollo/client";

  export default class UploadHttpLink extends ApolloLink {
    constructor(options?: {
      uri?: string | ((operation: ApolloLink.Operation) => string);
      credentials?: RequestCredentials;
      headers?: Record<string, string>;
      fetch?: typeof fetch;
      fetchOptions?: RequestInit;
    });
  }
}
