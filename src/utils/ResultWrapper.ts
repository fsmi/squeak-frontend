import { useToasts } from "@/stores/toasts";
import type { FetchResult } from "@apollo/client";

export const useCatchErrorResult = <T, V>(
  result: FetchResult<T> | null,
  callback: (
    data: NonNullable<FetchResult<T>["data"]>,
  ) => Promise<V> | undefined,
) => {
  toastError(result);

  if (result?.data) {
    return callback(result.data);
  }
};

export const useCatchError = <T>(
  result: FetchResult<T> | null,
  callback: (data: NonNullable<FetchResult<T>["data"]>) => void,
) => {
  toastError(result);

  if (result?.data) {
    callback(result.data);
  }
};

export const toastError = <T>(result: FetchResult<T> | null) => {
  if (!result) return;
  if (result.errors) {
    const $toast = useToasts();
    result.errors.forEach((e) => {
      $toast.error(e.name + ": " + e.message);
    });
  }
  return result.data;
};
