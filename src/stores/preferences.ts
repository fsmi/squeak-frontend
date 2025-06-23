import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import { computed, type Ref } from "vue";
import type { LogLevel } from "./logging";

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
    stacktrace: {
      collect: false,
      all: false,
    },
  },
};

const preferenceMetadata: PreferenceMetadata = {
  __ordering: ["cart", "depositReturn", "quickfilter", "logging"],
  logging: {
    __ordering: ["logLevel", "numberOfEntries", "stacktrace"],
    stacktrace: {
      __ordering: ["collect", "all"],
      all: {
        depends: {
          "logging.stacktrace.collect": true,
        },
      },
    },
  },
};

type Tail<T extends string> = T extends `${infer _}.${infer Rest}`
  ? Tail<Rest>
  : T;
type Head<T extends string> = T extends `${infer Head}.${infer _}` ? Head : T;
type TailRest<T extends string> = T extends `${infer Head}.${infer Rest}`
  ? `${Head}${TailRest<Rest> extends "" ? "" : `.${TailRest<Rest>}`}`
  : "";
type HeadRest<T extends string> = T extends `${infer _}.${infer Rest}`
  ? Rest
  : T;

type Get<
  G extends { [key: string]: unknown },
  K extends PrefixKeys<G>,
> = K extends `${infer Key}.${infer Rest}`
  ? Key extends keyof NonNullable<Required<G>>
    ? NonNullable<Required<G>>[Key] extends { [key: string]: unknown }
      ? Rest extends PrefixKeys<NonNullable<Required<G>>[Key]>
        ? Get<NonNullable<Required<G>>[Key], Rest>
        : never
      : never
    : never
  : K extends keyof Required<G>
    ? G[K]
    : G;

export type Preference = boolean | string | number | undefined;
export type PreferenceGroup = { [key: string]: Preference | PreferenceGroup };
type GroupKeys<G extends PreferenceGroup> = {
  [K in Exclude<keyof G, symbol>]: G[K] extends PreferenceGroup ? K : never;
}[Exclude<keyof G, symbol>];

type Prefix<T extends string> = T extends "" ? "" : `.${T}`;
type Suffix<T extends string> = T extends "" ? "" : `${T}.`;
type NestedKeys<T> = (
  T extends object
    ? {
        [K in Exclude<keyof T, symbol>]: `${K}${Prefix<NestedKeys<T[K]>>}`;
      }[Exclude<keyof T, symbol>]
    : ""
) extends infer D
  ? Extract<D, string>
  : never;

type PrefixKeys<T extends { [key: string]: unknown }> =
  | Exclude<keyof T, symbol>
  | {
      [key in Exclude<keyof T, symbol>]: key extends string
        ? NonNullable<T[key]> extends { [key: string]: unknown }
          ? `${key}.${PrefixKeys<NonNullable<T[key]>>}`
          : `${key}`
        : never;
    }[Exclude<keyof T, symbol>];

export type Preferences = typeof defaultPreferences;
export type PreferenceKeys = NestedKeys<Preferences>;
export type PreferencePrefixKeys = PrefixKeys<Preferences>;
export type PrefixPreferences =
  | Get<Preferences, PreferencePrefixKeys>
  | {
      [key in Exclude<keyof Preferences, symbol>]: Pick<Preferences, key>;
    }[Exclude<keyof Preferences, symbol>];

export type FlattenedPreferenceGroup<G extends PreferenceGroup> = {
  [key in NestedKeys<G>]: ResolvePreference<G, key>;
};
export type FlattenedPreferences = FlattenedPreferenceGroup<Preferences>;

type PreferenceDataMap<Key extends PreferenceKeys> = {
  depends: Partial<{
    [key in Exclude<PreferenceKeys, Key>]:
      | Get<Preferences, key>
      | Get<Preferences, key>[]
      | ((value: Get<Preferences, key>) => boolean);
  }>;
};

type PreferenceGroupDataMap<G> = {
  __ordering?: (keyof G)[];
};
type NestedPreferenceDataMap<Key extends string, P> = P extends object
  ? Partial<{
      [key in Exclude<keyof P, symbol>]: P[key] extends object
        ? NestedPreferenceDataMap<`${Suffix<Key>}${key}`, P[key]> &
            PreferenceGroupDataMap<P[key]>
        : NestedPreferenceDataMap<`${Suffix<Key>}${key}`, P[key]>;
    }> &
      PreferenceGroupDataMap<P>
  : Key extends PreferenceKeys
    ? PreferenceDataMap<Key>
    : never;
/**
 * This type allows to define additional data related to correctly display and handle preferences, e.g. wether a preference is only enabled iff other preferences has certain values.
 */
export type PreferenceMetadata = NestedPreferenceDataMap<"", Preferences>;

type FlattenedPreferenceMetadataGroup<
  Prefix extends string,
  G extends PreferenceGroup,
> = {
  [key in NestedKeys<G>]: `${Suffix<Prefix>}${key}` extends PrefixKeys<PreferenceMetadata>
    ? Get<PreferenceMetadata, `${Suffix<Prefix>}${key}`>
    : never;
};
type FlattenedPreferenceMetadatas = Partial<{
  [key in PreferenceKeys]: key extends PrefixKeys<
    Required<typeof preferenceMetadata>
  >
    ? Get<Required<typeof preferenceMetadata>, key>
    : never;
}>;
type PreferenceRef<Key extends PreferenceKeys> = {
  value: Ref<Get<Preferences, Key>>;
  enabled: Ref<boolean>;
};
export type FlattenedPreferenceRefKeys =
  `${NestedKeys<Preferences>}.${keyof PreferenceRef<PreferenceKeys>}`;
/**
 * This type speciefies the shorthand-getters of the preferences, e.g.
 *    instead of
 *
 *        usePreferences().get('this.is.a.key', true);
 *        usePreferences().set('this.is.a.key', false);
 *
 *    and accessing each other property of `PreferenceDataMap` individually,
 *    we can write
 *
 *        usePreferences()['this.is.a.key.value'] // returns the value;
 *        usePreferences()['this.is.a.key.value'] = true // sets the value;
 *        usePreferences()['this.is.a.key.enabled'];
 *        ...
 *
 *    using `storeToRefs` allows to directly retrieve writable refs.
 */
export type FlattenedPreferenceRefs = {
  [k in FlattenedPreferenceRefKeys]: PreferenceRef<TailRest<k>>[Tail<k>];
};

export type ResolvePreference<
  G extends PreferenceGroup,
  Key extends NestedKeys<G>,
> =
  Head<Key> extends keyof G
    ? G[Head<Key>] extends PreferenceGroup
      ? HeadRest<Key> extends NestedKeys<G[Head<Key>]>
        ? ResolvePreference<G[Head<Key>], HeadRest<Key>>
        : never
      : G[Head<Key>]
    : never;

// --------------------------------------- Type guards--------------------------------------------------------

function isKeyNestedKey<G extends PreferenceGroup, Key extends keyof G>(
  group: G,
  key: Key,
): key is NestedKeys<G> {
  return key in group && typeof group[key] !== "object";
}

function isPreferenceOf<G extends PreferenceGroup, Key extends NestedKeys<G>>(
  group: G,
  key: Key | keyof G,
  entry: PreferenceGroup | Preference,
): entry is NonNullable<ResolvePreference<G, Key>> {
  if (group[key] !== undefined && typeof entry !== "object") {
    return true;
  } else {
    const index = (key as string).indexOf(".");
    if (index < 0) {
      return false;
    } else {
      return isPreferenceOf(
        group[(key as string).substring(0, index)] as PreferenceGroup,
        (key as string).substring(index + 1),
        entry,
      );
    }
  }
}
function isPartOf<G extends PreferenceGroup, K extends keyof G>(
  entries: G,
  key: K,
  entry: PreferenceGroup | Preference,
): entry is G[K] {
  return key in entries && typeof entries[key] === typeof entry;
}
function isPreferenceGroup(
  entry: PreferenceGroup | Preference,
): entry is PreferenceGroup {
  return typeof entry === "object";
}
function isGroupOf<G extends PreferenceGroup, K extends keyof G>(
  entries: G,
  key: K,
  entry: PreferenceGroup | Preference,
): entry is G[K] & PreferenceGroup {
  return isPartOf(entries, key, entry) && isPreferenceGroup(entry);
}
function isValidComposedKey<
  G1 extends PreferenceGroup,
  K1 extends keyof G1,
  G2 extends PreferenceGroup,
  K2 extends keyof G2,
>(
  group1: G1,
  key1: K1,
  group2: G2,
  key2: K2,
  composed: string,
): composed is NestedKeys<G1> {
  const length = key1.toString().length;
  return (
    composed.substring(0, length) === key1 &&
    composed[length] === "." &&
    composed.substring(length + 1) === key2
  );
}

// ------------------ Utils regarding store and preferences --------------------

function validatePreferences<G extends PreferenceGroup, D extends G>(
  loaded: G,
  def: D,
): G {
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

// ------------------------ preferences store -------------------------------------

export const usePreferences = defineStore("preferences", () => {
  const preferences = useLocalStorage("preferences", defaultPreferences, {
    mergeDefaults: validatePreferences,
  });

  const state = { preferences };

  // actions
  function get<K extends PreferenceKeys>(
    key: K,
    def: Get<Preferences, K>,
  ): Get<Preferences, K> {
    const value = resolveGroup(key, preferences.value)[extractKey(key)] ?? def;
    if ((value === undefined || value === null) && value !== def) {
      throw `Key ${key} does not exist in the preferences`;
    }
    return value as Get<Preferences, K>;
  }

  function getUnchecked<K extends PreferenceKeys>(
    key: K,
  ): Get<Preferences, K> | undefined | null {
    const value = resolveGroup(key, preferences.value)[extractKey(key)];
    return value as Get<Preferences, K> | undefined | null;
  }

  function set<K extends PreferenceKeys>(key: K, value: Get<Preferences, K>) {
    resolveGroup(key, preferences.value)[extractKey(key)] = value;
  }

  function getPreferenceMetadata<Key extends PreferenceKeys>(
    key: Key,
  ): FlattenedPreferenceMetadatas[Key] {
    const value = resolveGroup(key, preferences.value)[extractKey(key)];
    return value as FlattenedPreferenceMetadatas[Key];
  }

  const actions = { get, getUnchecked, set, getPreferenceMetadata };

  // getters
  const flattenedCategoriesOrdering = computed(() => {
    function flattenedOrdering<G extends PreferenceGroup>(
      group: G,
      metadata: { [key in keyof G]: unknown } | undefined,
    ): NestedKeys<G>[] {
      const keys =
        (metadata as PreferenceGroupDataMap<G>)?.__ordering ||
        Object.keys(group);
      return keys.flatMap((key) => {
        if (typeof group[key] === "object") {
          return flattenedOrdering(
            group[key],
            metadata
              ? (metadata[key] as {
                  [key in keyof (typeof group)[typeof key]]: unknown;
                })
              : undefined,
          ).map((_key) => `${key.toString()}.${_key}` as NestedKeys<G>);
        } else {
          return [key as NestedKeys<G>];
        }
      });
    }
    const ordering =
      preferenceMetadata.__ordering || Object.keys(defaultPreferences);
    return ordering
      .map((key) => {
        const _key = key as keyof Preferences;
        if (typeof defaultPreferences[_key] === "object") {
          return [
            _key,
            flattenedOrdering(
              defaultPreferences[_key],
              preferenceMetadata[
                _key
              ] as undefined /* TODO: Improve this type cast */,
            ),
          ];
        } else {
          return [_key, [_key]];
        }
      })
      .filter((entry) => entry.length > 0 && entry[1].length > 0) as {
      [key in keyof Preferences]: [key, NestedKeys<Preferences[key]>[]];
    }[keyof Preferences][];
  });

  const flattenedCategories = computed(() => {
    function flatten<G extends PreferenceGroup>(
      group: G,
    ): FlattenedPreferenceGroup<G> {
      return Object.entries(group).reduce(
        (acc, [key, entry]: [keyof G, PreferenceGroup | Preference]) => {
          if (isKeyNestedKey(group, key) && isPreferenceOf(group, key, entry)) {
            return { ...acc, [key]: entry };
          } else if (isPreferenceGroup(entry)) {
            Object.entries(flatten(entry)).forEach(([_key, pref]) => {
              const _pref = pref as Preference;
              const composedKey = `${key as string}.${_key}`;
              if (
                isValidComposedKey(group, key, entry, _key, composedKey) &&
                isPreferenceOf(group, composedKey, _pref)
              ) {
                acc[composedKey] = _pref;
              }
            });
          }
          return acc;
        },
        {} as FlattenedPreferenceGroup<G>,
      );
    }
    const entries = Object.entries(preferences.value);
    return entries.reduce(
      (acc, [key, entry]) => {
        const _key = key as Head<PreferenceKeys>;
        if (isGroupOf(defaultPreferences, _key, entry)) {
          return {
            ...acc,
            [_key]: flatten(entry as Preferences[GroupKeys<Preferences>]),
          };
        } else {
          return { ...acc, [_key]: entry };
        }
      },
      {} as {
        [key in keyof Preferences]: Preferences[key] extends PreferenceGroup
          ? FlattenedPreferenceGroup<Preferences[key]>
          : Preference;
      },
    );
  });

  const flattened = computed(() => {
    const entries = Object.entries(flattenedCategories.value);
    return entries.reduce((acc, [key, entry]) => {
      const _key = key as keyof Preferences;
      if (isGroupOf(flattenedCategories.value, _key, entry)) {
        return {
          ...acc,
          ...Object.fromEntries(
            Object.entries(entry).map(([key, value]) => [
              `${_key}.${key}`,
              value,
            ]),
          ),
        };
      } else {
        return { ...acc, [key]: entry };
      }
    }, {} as FlattenedPreferenceGroup<Preferences>);
  });

  const flattenedDefaults = computed(() => {
    const entries = Object.entries(defaultPreferences);
    return entries.reduce((acc, [key, entry]) => {
      const _key = key as keyof Preferences;
      if (isGroupOf(flattenedCategories.value, _key, entry)) {
        return {
          ...acc,
          ...Object.fromEntries(
            Object.entries(entry).map(([key, value]) => [
              `${_key}.${key}`,
              value,
            ]),
          ),
        };
      } else {
        return { ...acc, [key]: entry };
      }
    }, {} as FlattenedPreferenceGroup<Preferences>);
  });

  const flattenedMetadata = computed(() => {
    function flatten<
      Prefix extends string,
      G extends PreferenceGroup,
      M extends NestedPreferenceDataMap<Prefix, G>,
    >(
      prefix: Prefix,
      group: G,
      metadata: M,
    ): FlattenedPreferenceMetadataGroup<typeof prefix, G> {
      return Object.entries(group).reduce(
        (acc, [key, entry]) => {
          if (metadata === undefined || metadata[key] === undefined) {
            return acc;
          }
          if (isKeyNestedKey(group, key) && isPreferenceOf(group, key, entry)) {
            return { ...acc, [key]: metadata[key] };
          } else if (isPreferenceGroup(entry)) {
            const result =
              prefix === ""
                ? flatten(
                    key,
                    entry,
                    metadata[key] as NestedPreferenceDataMap<
                      typeof key,
                      typeof entry
                    >,
                  )
                : flatten(
                    `${prefix}.${key}`,
                    entry,
                    metadata[key] as NestedPreferenceDataMap<
                      `${typeof prefix}.${typeof key}`,
                      typeof entry
                    >,
                  );
            const entries = Object.entries(result).map(([_key, value]) => [
              `${key}.${_key}`,
              value,
            ]);
            return { ...acc, ...Object.fromEntries(entries) };
          }
        },
        {} as FlattenedPreferenceMetadataGroup<typeof prefix, G>,
      ) as FlattenedPreferenceMetadataGroup<typeof prefix, G>;
    }
    return flatten("", defaultPreferences, preferenceMetadata);
  });

  const keys = computed(() => {
    const _key: <G extends PreferenceGroup, K extends Exclude<keyof G, symbol>>(
      group: G,
      key: K,
    ) => NestedKeys<G>[] = <
      G extends PreferenceGroup,
      K extends Exclude<keyof G, symbol>,
    >(
      group: G,
      key: K,
    ) => {
      if (isPreferenceOf(group, key, group[key])) {
        return [key] as NestedKeys<G>[];
      } else {
        return Object.keys(group[key]!).flatMap((k) =>
          _key(group[key] as PreferenceGroup, k).map(
            (k) => `${key}.${k}` as NestedKeys<G>,
          ),
        );
      }
    };
    return Object.keys(preferences.value).flatMap((k) =>
      _key(preferences.value, k as keyof typeof preferences.value),
    ) as PreferenceKeys[];
  });

  const preferenceRefs: FlattenedPreferenceRefs = keys.value.reduce(
    (acc, key) => {
      const enabled: Ref<boolean> = computed(() => {
        if (flattenedMetadata.value[key] === undefined) {
          return true;
        }
        return Object.entries(flattenedMetadata.value[key]?.depends).reduce(
          (acc, [key, value]) => {
            const _key = key as PreferenceKeys;
            const prefValue = flattened.value[_key] as Get<
              Preferences,
              typeof _key
            >;
            if (Array.isArray(value)) {
              return acc && value.find((v) => v === prefValue) !== undefined;
            } else if (typeof value === "function") {
              return (
                acc &&
                (value as (value: typeof prefValue) => boolean)(prefValue)
              );
            } else {
              return acc && value === prefValue;
            }
          },
          true,
        );
      });
      const value = computed({
        get() {
          return enabled.value
            ? flattened.value[key]
            : flattenedDefaults.value[key];
        },
        set(value) {
          set(key, value);
        },
      });
      return { ...acc, [`${key}.value`]: value, [`${key}.enabled`]: enabled };
    },
    {} as FlattenedPreferenceRefs,
  ) as FlattenedPreferenceRefs;

  const getters = {
    flattened,
    flattenedCategories,
    flattenedCategoriesOrdering,
    ...preferenceRefs,
  };

  return { ...state, ...actions, ...getters };
});
