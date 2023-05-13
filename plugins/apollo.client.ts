export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook("apollo:error", (error) => {
    const { $toast } = useNuxtApp();
    console.error(error.graphQLErrors);
    error.graphQLErrors?.forEach((err) => $toast.error(err.message));
  });
});
