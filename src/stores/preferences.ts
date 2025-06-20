import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import type { LogLevel } from "./logging";
import { computed } from "vue";

export type Preference = boolean | string | number | undefined;
export type PreferenceGroup = { [key: string]: Preference | PreferenceGroup };
export type FlattenedPreferenceGroup = { [key: string]: Preference };
export type FlattenedPreferences = {
  [key: string]: FlattenedPreferenceGroup | Preference;
};

const defaultPreferences = {
  cart: {
    billing: {
      strategy: "total",
    },
  },
  quickfilter: {
    enabled: true,
    shorted: true,
  },
  depositReturn: {
    linkSearchBoxes: false,
  },
  logging: {
    numberOfEntries: 200 as 100 | 200 | 500 | 1000,
    logLevel: "info" as LogLevel,
    stacktrace: false,
    allStacktraces: false,
  },
};

type Prefix<T extends string> = T extends "" ? "" : `.${T}`;
type NestedKeys<T> = (
  T extends object
    ? {
        [K in Exclude<keyof T, symbol>]: `${K}${Prefix<NestedKeys<T[K]>>}`;
      }[Exclude<keyof T, symbol>]
    : ""
) extends infer D
  ? Extract<D, string>
  : never;

export type PreferenceKeys = NestedKeys<typeof defaultPreferences>;
type PreferenceType<P, K extends string> = K extends keyof P
  ? P[K]
  : K extends `${infer K2}.${infer Tail}`
    ? K2 extends keyof P
      ? PreferenceType<P[K2], Tail>
      : never
    : never;

function validatePreferences(
  loaded: PreferenceGroup,
  def: PreferenceGroup,
): PreferenceGroup {
  const filtered = Object.entries(loaded)
    .filter(([key]) => Object.hasOwn(def, key))
    .map(([key, value]) => {
      const defValue = def[key];
      if (typeof value === "object" && typeof defValue === "object") {
        return [key, validatePreferences(value, defValue)];
      } else if (typeof value !== typeof defValue) {
        return [key, defValue];
      } else {
        return [key, value];
      }
    });
  const entries = [
    ...Object.entries(def).filter(
      ([key]) => !Object.hasOwn(Object.fromEntries(filtered), key),
    ),
    ...filtered,
  ];
  return Object.fromEntries(entries.sort());
}

function extractKey(key: string): string {
  return key.split(".").reverse()[0];
}

function resolveGroup(key: string, group: PreferenceGroup): PreferenceGroup {
  const [head, ...remainder] = key.split(".");
  const tail = remainder.join(".");
  if (tail === undefined || tail === "") {
    return group;
  } else {
    return resolveGroup(tail, group[head] as PreferenceGroup);
  }
}

export const usePreferences = defineStore("preferences", () => {
  const preferences = useLocalStorage("preferences", defaultPreferences, {
    mergeDefaults: validatePreferences,
  });

  const state = { preferences };

  // actions
  function get<K extends PreferenceKeys>(
    key: K,
    def: PreferenceType<typeof defaultPreferences, K>,
  ): PreferenceType<typeof defaultPreferences, K> {
    const value = resolveGroup(key, preferences)[extractKey(key)] ?? def;
    if ((value === undefined || value === null) && value !== def) {
      throw `Key ${key} does not exist in the preferences`;
    }
    return value as PreferenceType<typeof defaultPreferences, K>;
  }

  function getUnchecked<K extends PreferenceKeys>(
    key: K,
  ): PreferenceType<typeof defaultPreferences, K> | undefined | null {
    const value = resolveGroup(key, preferences)[extractKey(key)];
    return value as
      | PreferenceType<typeof defaultPreferences, K>
      | undefined
      | null;
  }

  function set<K extends PreferenceKeys>(
    key: K,
    value: PreferenceType<typeof defaultPreferences, K>,
  ) {
    resolveGroup(key, preferences)[extractKey(key)] = value;
  }

  const actions = { get, getUnchecked, set }

  // getters
  const flattened = computed(() => {
    const flatten: (group: PreferenceGroup) => FlattenedPreferenceGroup = (
      group,
    ) => {
      return Object.entries(group).reduce((acc, [key, group]) => {
        if (typeof group !== "object") {
          acc[key] = group;
        } else {
          Object.entries(flatten(group)).forEach(
            ([_key, pref]) => (acc[key + "." + _key] = pref),
          );
        }
        return acc;
      }, {} as FlattenedPreferenceGroup);
    };
    return Object.entries(preferences).reduce((acc, [key, group]) => {
      if (typeof group !== "object") {
        acc[key] = group;
      } else {
        acc[key] = flatten(group);
      }
      return acc;
    }, {} as FlattenedPreferences);
  });

  // TODO: add refs to metadata

  const getters = { flattened }

  return { ...state, ...actions, ...getters }
})
