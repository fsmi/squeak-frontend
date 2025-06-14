import { useLog } from "@/stores/logging"
import type { App } from "vue";

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $log: ReturnType<typeof useLog>;
  }
}

export function registerLogger(app: App) {
  app.mixin({
    beforeCreate() {
      if (!this.$log) {
        (this.$log) = useLog()
      }
    }
  })

  const $log = useLog();
  app.config.errorHandler = (err, instance, info) => {
    $log.error(`Vue error:`, { err, info});
  }
  window.addEventListener('unhandledrejection', (event) => {
    $log.error('Unhandled rejection', event.reason);
  })
  window.addEventListener('error', (error) => {
    $log.error('Global JS Error', error.error)
  })
  
  globalThis.info = $log.info
  globalThis.warn = $log.warn
  globalThis.error = $log.error
  globalThis.debug = $log.debug
}

export default {

}