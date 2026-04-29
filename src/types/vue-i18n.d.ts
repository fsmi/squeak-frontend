import "@vue/runtime-core";

declare module "@vue/runtime-core" {
  export interface ComponentCustomProperties {
    $t: (key: string, values?: Record<string, unknown> | unknown[]) => string;
    $tc: (
      key: string,
      count: number,
      values?: Record<string, unknown> | unknown[],
    ) => string;
    $tm: (key: string) => unknown;
    $d: (value: number | Date, key?: string, locale?: string) => string;
    $n: (value: number, key?: string, locale?: string) => string;
  }
}
