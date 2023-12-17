import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";

export type Preference = boolean | string | number;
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

export const usePreferences = defineStore({
    id: 'preferences',
    state: () => ({
        preferences: useLocalStorage('preferences', defaultPreferences, { mergeDefaults: validatePreferences })
    }),
    actions: {
        getPreference(key: PreferenceKeys, def?: Preference) {
            return (resolveGroup(key, this.preferences)[extractKey(key)] ?? def) as
            | Preference
            | undefined;
        },
        setPreference(key: PreferenceKeys, preference: Preference) {
            resolveGroup(key, this.preferences)[extractKey(key)] = preference
        }
    },
    getters: {
        flattened: ({ preferences }) => {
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
        }
    }
})