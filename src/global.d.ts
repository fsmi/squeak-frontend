// Typescript requires the usage of var instead of let/const to declare global variables.
// Global variables simplify the logging utility and produces cleaner code.

import { type Trace } from "@/stores/logging";

declare global {
  var info: (
    tag: string,
    message: string,
    other?: object,
    trace?: Trace,
  ) => Promise<void>;
  var warn: (
    tag: string,
    message: string,
    other?: object,
    trace?: Trace,
  ) => Promise<void>;
  var error: (
    tag: string,
    message: string,
    other?: { error?: Error; [key: string]: unknown },
    trace?: Trace,
  ) => Promise<void>;
  var debug: (
    tag: string,
    message: string,
    other?: { error?: Error; [key: string]: unknown },
    trace?: Trace,
  ) => Promise<void>;
  var __COMMIT_HASH__: string;
  var __APP_VERSION__: string;
}
