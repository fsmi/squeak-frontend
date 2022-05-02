import { defineNuxtPlugin } from "#app"
import { ApolloClient, InMemoryCache } from "@apollo/client/core"
import { DefaultApolloClient } from "@vue/apollo-composable"

export default defineNuxtPlugin((nuxtApp) => {
  console.log('1')
  const apolloClient = new ApolloClient({
    cache: new InMemoryCache(),
    uri: 'https://api.squeak-test.fsmi.uni-karlsruhe.de/',
    // configuration //
  })
  console.log('2')
  nuxtApp.vueApp.provide(DefaultApolloClient, apolloClient)
  console.log('3')
})

