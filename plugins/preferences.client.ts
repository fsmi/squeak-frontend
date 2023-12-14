import { defineNuxtPlugin } from "#app";
import { StoredObservable } from "~/composables/Observer";

export type Preference = boolean | string | number;
export type PreferenceGroup = { [key: string]: Preference | PreferenceGroup };
export type FlattenedPreferenceGroup = { [key: string]: Preference };
export type FlattenedPreferences = {
  [key: string]: FlattenedPreferenceGroup | Preference;
};

const PREFERENCE_MANAGER_KEY = "preferences";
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

type Prefix<T extends string> = T extends "" ? "" : `.${T}`

type NestedKeys<T> = (T extends object ?
    { [K in Exclude<keyof T, symbol>]: `${K}${Prefix<NestedKeys<T[K]>>}` }[Exclude<keyof T, symbol>]
    : "") extends infer D ? Extract<D, string> : never;
  
export type PreferenceKeys = NestedKeys<typeof defaultPreferences>;

export class PreferenceManager extends StoredObservable<PreferenceGroup> {
  static #instance: PreferenceManager;

  public static instance() {
    if (PreferenceManager.#instance === undefined) {
      PreferenceManager.#instance = new PreferenceManager();
    }
    return PreferenceManager.#instance;
  }

  private static default(): PreferenceGroup {
    return defaultPreferences;
  }

  private static validatePreferences(
    loaded: PreferenceGroup,
    def: PreferenceGroup,
  ): PreferenceGroup {
    const filtered = Object.entries(loaded)
      .filter(([key]) => Object.hasOwn(def, key))
      .map(([key, value]) => {
        const defValue = def[key];
        if (typeof value === "object" && typeof defValue === "object") {
          return [key, PreferenceManager.validatePreferences(value, defValue)];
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
    return Object.fromEntries(entries.toSorted());
  }

  private constructor() {
    console.log("a");
    super(
      PREFERENCE_MANAGER_KEY,
      PreferenceManager.default(),
      () => window?.localStorage,
      (value) =>
        PreferenceManager.validatePreferences(
          value as PreferenceGroup,
          PreferenceManager.default(),
        ),
      (v) => v,
    );
    console.log("a");

    PreferenceManager.#instance = this;
  }

  private extractKey(key: string): string {
    return key.split(".").reverse()[0];
  }

  private resolveGroup(key: string, group: PreferenceGroup): PreferenceGroup {
    const [head, ...remainder] = key.split(".");
    const tail = remainder.join(".");
    if (tail === undefined || tail === "") {
      return group;
    } else {
      return this.resolveGroup(tail, group[head] as PreferenceGroup);
    }
  }

  public getFlattened(): FlattenedPreferences {
    console.log("a");
    const flatten: (group: PreferenceGroup) => FlattenedPreferenceGroup = (
      group,
    ) => {
      console.log(group);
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
    return Object.entries(this.get()).reduce((acc, [key, group]) => {
      console.log(group);
      if (typeof group !== "object") {
        acc[key] = group;
      } else {
        acc[key] = flatten(group);
      }
      return acc;
    }, {} as FlattenedPreferences);
  }

  public getPreference(key: PreferenceKeys, def?: Preference): Preference | undefined {
    return (this.resolveGroup(key, this.get())[this.extractKey(key)] ?? def) as
      | Preference
      | undefined;
  }

  public setPreference(key: PreferenceKeys, preference: Preference) {
    this.update((pref) => {
      this.resolveGroup(key, pref)[this.extractKey(key)] = preference;
      return pref;
    });
    this.resolveGroup(key, this.get())[this.extractKey(key)] = preference;
  }
}

export default defineNuxtPlugin(() => {
  return {
    provide: {
      usePreferences: PreferenceManager.instance(),
    },
  };
});
