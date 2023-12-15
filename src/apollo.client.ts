import { defineNuxtPlugin } from "#app";
import type { ErrorResponse } from "@nuxtjs/apollo";

export default defineNuxtPlugin((nuxtApp) => {
  // @ts-ignore: The hook does not get registered properly and therefore is not in the allowed RuntimeNuxtHooks
  nuxtApp.hook("apollo:error", (error: ErrorResponse) => {
    const { $toast } = useNuxtApp();
    console.error(error.graphQLErrors);
    error.graphQLErrors?.forEach((err) => $toast.error(err.message));
  });
});
