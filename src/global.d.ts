// Typescript requires the usage of var instead of let/const to declare global variables.
// Global variables simplify the logging utility and produces cleaner code.
/* eslint-disable no-var */

import { useLog } from '@/stores/logging';

declare global {
  var info: ReturnType<typeof useLog>['info'];
  var warn: ReturnType<typeof useLog>['warn'];
  var error: ReturnType<typeof useLog>['error'];
  var debug: ReturnType<typeof useLog>['debug'];
}