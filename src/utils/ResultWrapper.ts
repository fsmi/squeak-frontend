import { useToasts } from "@/stores/toasts";
import type {
  ApolloError,
  FetchResult,
  OperationVariables,
  QueryResult,
} from "@apollo/client";
import type { UseMutationReturn, UseQueryReturn } from "@vue/apollo-composable";
import type { OnResultContext } from "@vue/apollo-composable/dist/useQuery";
import type { GraphQLError } from "graphql";

export const useQueryResult = <T, V extends OperationVariables, R = void>(
  query: UseQueryReturn<T, V>,
  onResult: (data: T, context: OnResultContext) => R,
  stop: boolean = true,
) => {
  return new Promise<R>((resolve, reject) => {
    const { off: queryOff } = query.onResult((param, context) => {
      const $toast = useToasts();

      if (param.errors) {
        param.errors.forEach((e) => {
          error("QueryResultWrapper", "GraphQL Query returned error", {
            errors: param.errors,
          });
          $toast.error(e.name + ": " + e.message);
          reject();
        });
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

export const useMutationResult = <T, V extends OperationVariables>(
  mutation: UseMutationReturn<T, V>,
  onResult: (data: T, context: OnResultContext) => void,
  off: boolean = false,
) => {
  const onDoneListener = mutation.onDone((param, context) => {
    const $toast = useToasts();

    if (param.errors) {
      error("QueryResultWrapper", "GraphQL Mutation returned error", {
        errors: param.errors,
      });
      param.errors.forEach((e) => {
        $toast.error(e.name + ": " + e.message);
      });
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

export const useCatchErrorResult = <T, V>(
  result: FetchResult<T> | null,
  callback: (
    data: NonNullable<FetchResult<T>["data"]>,
  ) => Promise<V> | undefined,
) => {
  handleError(result);

  if (result?.data) {
    return callback(result.data);
  }
};

export const useCatchError = <T>(
  result: FetchResult<T> | QueryResult<T> | null,
  callback: (data: NonNullable<FetchResult<T>["data"]>) => void,
) => {
  handleError(result);

  if (result?.data) {
    callback(result.data);
  }
};

export const handleError = <T>(
  result: FetchResult<T> | ApolloError | null,
  handler?: (error: GraphQLError | ApolloError) => void,
) => {
  if (!result) return;
  if ("errors" in result) {
    if (handler === undefined) {
      const $toast = useToasts();
      result.errors!.forEach((e) => {
        $toast.error(e.name + ": " + e.message);
      });
    } else {
      result.errors!.forEach((e) => handleError(e));
    }
  } else if ("data" in result) {
    return result.data;
  } else {
    const error = result as ApolloError;
    if (handler === undefined) {
      const $toast = useToasts();
      $toast.error(error.name + ": " + error.message);
    } else {
      handler(error);
    }
  }
};
