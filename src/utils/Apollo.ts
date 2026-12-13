import { apolloClient } from "@/apollo";
import type { OperationVariables, TypedDocumentNode } from "@apollo/client";
import {
  provideApolloClient,
  useMutation as uM,
  useQuery as uQ,
  useSubscription as uS,
  type OptionsParameter,
  type UseMutationOptions,
  type UseMutationReturn,
  type UseQueryReturn,
  type UseSubscriptionReturn,
  type VariablesParameter,
} from "@vue/apollo-composable/compat";

export const useMutation: <
  TResult,
  TVariables extends OperationVariables = OperationVariables,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  options?: UseMutationOptions<TResult, TVariables>,
) => UseMutationReturn<TResult, TVariables> = (document, options) => {
  return provideApolloClient(apolloClient)(() => uM(document, options));
};

export const useQuery: <
  TResult,
  TVariables extends OperationVariables = OperationVariables,
>(
  document: TypedDocumentNode<TResult, TVariables>,
) => UseQueryReturn<TResult, Record<string, never>> = (document) => {
  return provideApolloClient(apolloClient)(() => uQ(document));
};

export const useQueryV: <
  TResult,
  TVariables extends OperationVariables = OperationVariables,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: VariablesParameter<TVariables>,
) => UseQueryReturn<TResult, TVariables> = (document, variables) => {
  return provideApolloClient(apolloClient)(() => uQ(document, variables));
};

export const useQueryVOptions: <
  TResult,
  TVariables extends OperationVariables = OperationVariables,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: VariablesParameter<TVariables>,
  options: OptionsParameter<TResult, TVariables>,
) => UseQueryReturn<TResult, TVariables> = (document, variables, options) => {
  return provideApolloClient(apolloClient)(() =>
    uQ(document, variables, options),
  );
};

export const useSubscription: <
  TResult,
  TVariables extends OperationVariables = OperationVariables,
>(
  document: TypedDocumentNode<TResult, TVariables>,
) => UseSubscriptionReturn<TResult, Record<string, never>> = (document) => {
  return provideApolloClient(apolloClient)(() => uS(document));
};

export const useSubscriptionV: <
  TResult,
  TVariables extends OperationVariables = OperationVariables,
>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: VariablesParameter<TVariables>,
) => UseSubscriptionReturn<TResult, TVariables> = (document, variables) => {
  return provideApolloClient(apolloClient)(() => uS(document, variables));
};

export type GraphqlResponseType<D> =
  D extends UseMutationReturn<infer T, infer _V>
    ? T extends TypedDocumentNode<infer A, _V>
      ? A
      : T
    : D extends UseQueryReturn<infer T, infer _V>
      ? T extends TypedDocumentNode<infer A, _V>
        ? A
        : T
      : D extends UseSubscriptionReturn<infer T, infer _V>
        ? T extends TypedDocumentNode<infer A, _V>
          ? A
          : T
        : D extends TypedDocumentNode<infer A, infer _V>
          ? A
          : never;

export type GraphqlVariables<D> =
  D extends UseMutationReturn<infer _T, infer V>
    ? V
    : D extends UseQueryReturn<infer _T, infer V>
      ? V
      : D extends UseSubscriptionReturn<infer _T, infer V>
        ? V
        : D extends TypedDocumentNode<infer _T, infer V>
          ? V
          : never;
