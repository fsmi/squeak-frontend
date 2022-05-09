import { defineNuxtPlugin } from '#app'
import { createVuetify } from 'vuetify'

import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default defineNuxtPlugin((nuxtApp) => {
  console.log('vuetify')
  const vuetify = createVuetify({
    components,
    directives
  })
  nuxtApp.vueApp.use(vuetify)
})