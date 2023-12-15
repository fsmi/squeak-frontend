import './assets/main.css'

import { createApp, h, provide } from 'vue'
import App from './App.vue'
import router from './router'

// Vuetify
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from "vuetify/iconsets/mdi-svg";

export type vuetifyColors = "error" | "info" | "success" | "warning";
const vuetify = createVuetify({
  icons: {
    defaultSet: "mdi",
    aliases,
    sets: {
      mdi,
    },
  },
  theme: {
    // https://next.vuetifyjs.com/en/features/theme/
    defaultTheme: "light",
    themes: {
      light: {
        dark: false,
        colors: {
          background: "#F1F1F1",
          surface: "#FFFFFF",
          primary: "#000056",
          secondary: "#03339B",
          tertiary: "#b8d8f9",
          quaternary: "#ebf4fe",
          error: "#931010",
          info: "#7CBAEE",
          success: "#4CAF50",
          warning: "#FF5D00",
        },
      },
      dark: {
        dark: true,
        colors: {
          background: "#111111",
          surface: "#3A3A3A",
          primary: "#000056",
          tertiary: "#b8d8f9",
          quaternary: "#ebf4fe",
          secondary: "#03339B",
          error: "#931010",
          info: "#7CBAEE",
          success: "#4CAF50",
          warning: "#FF5D00",
        },
      },
    },
  },
  display: {
    mobileBreakpoint: "md",
  },
})

// Pinia
import { createPinia } from 'pinia'

// Apollo
import { createApolloProvider } from '@vue/apollo-option';
import { ApolloClient, InMemoryCache } from '@apollo/client/core'

// i18n
import i18n from "../i18n.config"
import { DefaultApolloClient, provideApolloClients } from '@vue/apollo-composable'

const cache = new InMemoryCache()
const apolloClient = new ApolloClient({
  cache,
  uri: () => import.meta.env.VITE_BACKEND_URL ?? "https://api.squeak-test.fsmi.uni-karlsruhe.de/"
})

const apolloProvider = createApolloProvider({
  defaultClient: apolloClient
})

const app = createApp({
  setup: () => {
    provide(DefaultApolloClient, apolloClient)
  },
  render: () => h(App)
})

app.use(router)
app.use(vuetify)
app.use(createPinia())
app.use(apolloProvider)
app.use(i18n)

app.mount('#app')
