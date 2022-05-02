import { defineNuxtConfig } from 'nuxt'

// https://v3.nuxtjs.org/api/configuration/nuxt.config
export default defineNuxtConfig({
  ssr: false,
  nitro: {
    routes: [
      '/'
    ]
  },
  css: ['vuetify/lib/styles/main.sass'],
  build: {
    transpile: [
      'vuetify',
      '@apollo/client',
      "@vue/apollo-composable",
      'ts-invariant/process',
    ]
  },
  vite: {
    define: {
      'process.env.DEBUG': 'false',
    }
  }
})
