// Typescript requires the usage of var instead of let/const to declare global variables.
// Global variables simplify the logging utility and produces cleaner code.
/* eslint-disable no-var */

import { type SourceSpan } from '@/stores/logging';

declare global {
  var info:  (tag: string, message: string, other?: object, source?: SourceSpan) => Promise<void>;
  var warn:  (tag: string, message: string, other?: object, source?: SourceSpan) => Promise<void>;
  var error: (tag: string, message: string, other?: { error?: Error, [key: string]: unknown}, source?: SourceSpan) => Promise<void>;
  var debug: (tag: string, message: string, other?: { error?: Error, [key: string]: unknown}, source?: SourceSpan) => Promise<void>;
}