import { getTrace, useLog, type Trace } from "@/stores/logging";
import type { App } from "vue";

declare module "@vue/runtime-core" {
  interface ComponentCustomProperties {
    $log: ReturnType<typeof useLog>;
  }
}

export function registerLogger(app: App) {
  const $log = useLog();

  globalThis.info = async (
    tag: string,
    message: string,
    other?: object,
    trace?: Trace,
  ) => $log.info(tag, message, trace ?? (await getTrace()), other);
  globalThis.warn = async (
    tag: string,
    message: string,
    other?: object,
    trace?: Trace,
  ) => $log.warn(tag, message, trace ?? (await getTrace()), other);
  globalThis.error = async (
    tag: string,
    message: string,
    other?: { error?: Error; [key: string]: unknown },
    trace?: Trace,
  ) => $log.error(tag, message, trace ?? (await getTrace()), other);
  globalThis.debug = async (
    tag: string,
    message: string,
    other?: { error?: Error; [key: string]: unknown },
    trace?: Trace,
  ) => $log.debug(tag, message, trace ?? (await getTrace()), other);

  app.mixin({
    beforeCreate() {
      if (!this.$log) {
        this.$log = {
          info,
          warn,
          error,
          debug,
        };
      }
    },
  });

  app.config.errorHandler = (err, instance, info) => {
    error("", `Vue error:`, { error: err as Error, info });
  };
  window.addEventListener("unhandledrejection", (event) => {
    error("", "Unhandled rejection", { reason: event.reason });
  });
  window.addEventListener("error", (err) => {
    error("", "Global JS Error", { error: err.error, err });
  });
}
