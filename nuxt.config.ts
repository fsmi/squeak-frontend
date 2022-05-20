import { defineNuxtConfig } from 'nuxt'
import '@nuxt3/apollo-module'

// https://v3.nuxtjs.org/api/configuration/nuxt.config
export default defineNuxtConfig({
  buildModules: [
    '@nuxt3/apollo-module',
  ],
  nitro: {
    routes: [
      '/vuetifytest'
    ]
  },
  css: ['vuetify/lib/styles/main.sass'],
  build: {
    transpile: [
      'vuetify',
      'ts-invariant/process',
      'graphql'
    ]
  },
  vite: {
    define: {
      'process.env.DEBUG': 'false',
    }
  },
  apollo: {
    //multiple clients possible
    default: {
      uri: 'https://api.squeak-test.fsmi.uni-karlsruhe.de/',
    },
  }
})
