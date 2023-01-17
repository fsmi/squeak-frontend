import { FetchResult } from "@apollo/client";

export const useCatchError = <T>(
  result: FetchResult<T> | null,
  callback: (data: NonNullable<FetchResult<T>["data"]>) => void
) => {
  console.log("useCatchError called");
  console.log(result);

  if (!result) return;

  console.log(result.errors);
  if (result.errors) {
    const { $toast } = useNuxtApp();

    result.errors.forEach((e) => {
      $toast.error(e.name + ": " + e.message);
    });
  }

  if (result.data) {
    callback(result.data);
  }
};
