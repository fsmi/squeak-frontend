import { getSourceSpan, useLog, type SourceSpan } from "@/stores/logging"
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

  globalThis.info = async (tag: string, message: string, other?: object, source?: SourceSpan) => $log.info(tag, message, source ?? await getSourceSpan(), other)
  globalThis.warn = async (tag: string, message: string, other?: object, source?: SourceSpan) => $log.warn(tag, message, source ?? await getSourceSpan(), other)
  globalThis.error = async (tag: string, message: string, other?: { error?: Error, [key: string]: unknown}, source?: SourceSpan) => $log.error(tag, message, source ?? await getSourceSpan(), other)
  globalThis.debug = async (tag: string, message: string, other?: { error?: Error, [key: string]: unknown}, source?: SourceSpan) => $log.debug(tag, message, source ?? await getSourceSpan(), other)

  app.config.errorHandler = (err, instance, info) => {
    error('', `Vue error:`, { error: err as Error, info});
  }
  window.addEventListener('unhandledrejection', (event) => {
    error('', 'Unhandled rejection', { reason: event.reason });
  })
  window.addEventListener('error', (err) => {
    error('', 'Global JS Error', { error: err.error, err })
  })
}