import { apolloClient } from "@/apollo"
import { provideApolloClient, type UseMutationOptions, type UseMutationReturn, type UseQueryOptions, type UseQueryReturn } from "@vue/apollo-composable"
import { useMutation as uM, useQuery as uQ } from "@vue/apollo-composable";
import type { OperationVariables, TypedDocumentNode } from '@apollo/client/core/index.js';
import type { VariablesParameter } from "@vue/apollo-composable/dist/useQuery";

export const useMutation: <TResult = any, TVariables extends OperationVariables = OperationVariables>(document: TypedDocumentNode<TResult, TVariables>, options?: UseMutationOptions<TResult, TVariables>) => UseMutationReturn<TResult, TVariables> = (document, options) => {
    return provideApolloClient(apolloClient)(() => uM(document, options))
}

export const useQuery: <TResult = any, TVariables extends OperationVariables = OperationVariables>(document: TypedDocumentNode<TResult, TVariables>) => UseQueryReturn<TResult, Record<string, never>> = (document) => {
    return provideApolloClient(apolloClient)(() => uQ(document))
}

export const useQueryV: <TResult = any, TVariables extends OperationVariables = OperationVariables>(document: TypedDocumentNode<TResult, TVariables>, variables: VariablesParameter<TVariables>) => UseQueryReturn<TResult, TVariables> = (document, variables) => {
    return provideApolloClient(apolloClient)(() => uQ(document, variables))
}