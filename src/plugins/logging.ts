import { logger, type Trace } from "@/stores/logging";
import type { App } from "vue";

declare module "@vue/runtime-core" {
  interface ComponentCustomProperties {
    $log: typeof logger;
  }
}

const getErrorInfos = (error: Error | unknown) => {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }
  return undefined;
};

export function registerLogger(app: App) {
  globalThis.info = async (
    tag: string,
    message: string,
    other?: object,
    trace?: Trace,
  ) => logger.info(tag, message, trace, other);
  globalThis.warn = async (
    tag: string,
    message: string,
    other?: object,
    trace?: Trace,
  ) => logger.warn(tag, message, trace, other);
  globalThis.error = async (
    tag: string,
    message: string,
    other?: { error?: Error; [key: string]: unknown },
    trace?: Trace,
  ) => logger.error(tag, message, trace, other);
  globalThis.debug = async (
    tag: string,
    message: string,
    other?: { error?: Error; [key: string]: unknown },
    trace?: Trace,
  ) => logger.debug(tag, message, trace, other);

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
    error("", `Vue error:`, {
      error: err as Error,
      info,
      other: getErrorInfos(err),
    });
  };
  window.addEventListener("unhandledrejection", (event) => {
    error("", "Unhandled rejection", {
      reason: event.reason,
      other: getErrorInfos(event.reason),
    });
  });
  window.addEventListener("error", (err) => {
    error("", "Global JS Error", {
      error: err.error,
      message: err.message,
      other: {
        ...getErrorInfos(err.error),
        filename: err.filename,
        line: err.lineno,
        column: err.colno,
      },
    });
  });
}
