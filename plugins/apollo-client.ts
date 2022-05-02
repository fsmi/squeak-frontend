import { defineNuxtPlugin } from "#app"
import { ApolloClient, InMemoryCache } from "@apollo/client/core"
import { DefaultApolloClient } from "@vue/apollo-composable"

export default defineNuxtPlugin((nuxtApp) => {
  const apolloClient = new ApolloClient({
    cache: new InMemoryCache()
    // configuration //
  })
  nuxtApp.vueApp.provide(DefaultApolloClient, apolloClient)
})

const apolloClient = new ApolloClient({
  cache: new InMemoryCache(),
  uri: 'https://api.squeak-test.fsmi.uni-karlsruhe.de/',
  // other configuration
})
