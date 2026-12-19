import { useToasts } from "@/stores/toasts";
import {
  CombinedGraphQLErrors,
  type ApolloLink,
  type ErrorLike,
  type OperationVariables,
} from "@apollo/client";
import type {
  UseMutationReturn,
  UseQueryOnResultContext,
  UseQueryReturn,
  UseSubscriptionReturn,
} from "@vue/apollo-composable/compat";
// import type { UseMutationReturn, UseQueryReturn } from "@vue/apollo-composable/compat";
import type { GraphQLError } from "graphql";

const apolloErrorHandler = (e: ErrorLike, toast: (text: string) => void) => {
  if (CombinedGraphQLErrors.is(e)) {
    e.errors.forEach((e) => {
      error("QueryResultWrapper", "GraphQL Query returned error", {
        errors: e,
      });
      toast(e.message);
    });
  } else {
    error("QueryResultWrapper", "GraphQL Query returned error", {
      errors: e,
    });
    toast(e.name + ": " + e.message);
  }
};

export const useQueryResult = <T, V extends OperationVariables, R = void>(
  query: UseQueryReturn<T, V>,
  onResult: (data: T, context: UseQueryOnResultContext) => R,
  stop: boolean = true,
) => {
  return new Promise<R>((resolve, reject) => {
    const { off: queryOff } = query.onResult((param, context) => {
      const $toast = useToasts();

      if (param.error) {
        apolloErrorHandler(param.error, $toast.error);
        reject();
      } else {
        if (param.data) {
          if (stop) {
            queryOff();
          }
          resolve(onResult(param.data, context));
        }
      }
    });
    const { off: errorOff } = query.onError((err) => {
      const $toast = useToasts();
      $toast.error("Error: API request failed");
      error("QueryResultWrapper", "API request failed", { error: err });
      console.error(error);
      if (stop) {
        errorOff();
      }
      reject();
    });
  });
};

export const useMutationResult = <T, V extends OperationVariables, _E = never>(
  mutation: UseMutationReturn<T, V>,
  onResult: (data: T, context: UseQueryOnResultContext) => void,
  off: boolean = false,
) => {
  const onDoneListener = mutation.onDone((param, context) => {
    const $toast = useToasts();

    if (param.error) {
      apolloErrorHandler(param.error, $toast.error);
    } else {
      if (param.data) {
        onResult(param.data, context);
      }
    }
    if (off) {
      onDoneListener.off();
    }
  });
  const onErrorListener = mutation.onError((err) => {
    const $toast = useToasts();
    $toast.error("Error: API request failed");
    error("MutationResultWrapper", "API request failed", { error: err });
    if (off) {
      onErrorListener.off();
    }
  });
};

export const useSubscriptionResult = <
  T,
  V extends OperationVariables,
  R = void,
>(
  subscription: UseSubscriptionReturn<T, V>,
  onResult: (data: T, context: UseQueryOnResultContext) => R,
  stop: boolean = false,
) => {
  return new Promise<R>((resolve, reject) => {
    const { off: queryOff } = subscription.onResult((param, context) => {
      const $toast = useToasts();

      if (param.error) {
        apolloErrorHandler(param.error, $toast.error);
        reject();
      } else {
        if (param.data) {
          if (stop) {
            queryOff();
          }
          resolve(onResult(param.data, context));
        }
      }
    });
    const { off: errorOff } = subscription.onError((err) => {
      const $toast = useToasts();
      $toast.error("Error: API request failed");
      error("SubscriptionResultWrapper", "API request failed", { error: err });
      console.error(error);
      if (stop) {
        errorOff();
      }
      reject();
    });
  });
};

export const useCatchErrorResult = <T, V>(
  result: ApolloLink.Result<T> | null,
  callback: (
    data: NonNullable<ApolloLink.Result<T>["data"]>,
  ) => Promise<V> | undefined,
) => {
  handleError(result);

  if (result?.data) return callback(result.data);
};

export const handleError = <T>(
  result: ApolloLink.Result<T> | GraphQLError | ErrorLike | null,
  handler?: (error: GraphQLError | ErrorLike) => void,
) => {
  if (!result) return;
  if ("errors" in result) {
    if (handler === undefined) {
      const $toast = useToasts();
      result.errors!.forEach((e) => {
        $toast.error((e as GraphQLError).name + ": " + e.message);
      });
    } else {
      result.errors!.forEach((e) => handleError(e));
    }
  } else if ("data" in result) {
    return result.data;
  } else {
    const error = result as GraphQLError;
    if (handler === undefined) {
      const $toast = useToasts();
      $toast.error(error.name + ": " + error.message);
    } else {
      handler(error);
    }
  }
};
