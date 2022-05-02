import { defineNuxtPlugin } from '#app'
import { createVuetify } from 'vuetify'
import {
  VApp,
  VAppBar,
  VBtn
} from 'vuetify/components'

// Import everything
// import * as components from 'vuetify/components'

export default defineNuxtPlugin((nuxtApp) => {
  console.log('vuetify')
  const vuetify = createVuetify({
    components: {
      VApp,
      VAppBar,
      VBtn
    }
  })
  nuxtApp.vueApp.use(vuetify)
})