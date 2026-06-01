import { Permission, type Faculty } from "@/model/generated/graphql";
import { arrayRange } from "@/utils/ArrayRange";
import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import { computed, type Ref } from "vue";
import { useAuth } from "./auth";
import type { LogLevel } from "./logging";

const defaultPreferences = {
  _meta: {
    version: 1,
  },
  cart: {
    billing: {
      strategy: "classic",
    },
    forceSelection: true,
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
  examRequest: {
    defaultFaculty: undefined as Faculty["displayName"] | undefined,
  },
  _eastereggs: {
    cheeseAsCursor: false,
  },
};

const preferenceMetadata: PreferenceMetadata = {
  __ordering: [
    "cart",
    "depositReturn",
    "quickfilter",
    "examRequest",
    "logging",
  ],
  cart: {
    permission: Permission.PrintDocuments,
  },
  depositReturn: {
    permission: Permission.ReturnDeposits,
  },
  examRequest: {
    permission: Permission.UpdateExamRequests,
  },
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

const preferenceMigrations: {
  [i: number]: (preferences: Preferences) => void;
} = {
  [1]: (preferences: Preferences) => {
    preferences._eastereggs.cheeseAsCursor = false;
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

type ProperPrefixKeys<T extends { [key: string]: unknown }> = Exclude<
  TailRest<Exclude<PrefixKeys<T>, number>>,
  ""
>;
type ParentGroupKeys<
  G extends { [key: string]: unknown },
  K extends Exclude<PrefixKeys<G>, number>,
> = K extends `${infer _U}.${infer _R}`
  ? TailRest<K> extends Exclude<PrefixKeys<G>, number>
    ? TailRest<K> | ParentGroupKeys<G, TailRest<K>>
    : never
  : never;
type ToPrefix<G extends { [key: string]: unknown }, K> =
  K extends PrefixKeys<G> ? K : never;
type ParentGroups<
  G extends { [key: string]: unknown },
  K extends Exclude<PrefixKeys<G>, number>,
> = Get<G, ToPrefix<G, ParentGroupKeys<G, K>>>[];

export type Preferences = typeof defaultPreferences;
export type PreferenceKeys = NestedKeys<Preferences>;
export type PreferencePrefixKeys = PrefixKeys<Preferences>;
export type PreferencesGroupPrefixKeys = ProperPrefixKeys<Preferences>;
export type PrefixPreferences =
  | Get<Preferences, PreferencePrefixKeys>
  | {
      [key in Exclude<keyof Preferences, symbol>]: Pick<Preferences, key>;
    }[Exclude<keyof Preferences, symbol>];
export type KeysOfType<
  T,
  K extends PreferenceKeys = PreferenceKeys,
> = K extends infer U
  ? U extends PreferenceKeys
    ? Get<Preferences, U> extends T
      ? U
      : never
    : never
  : never;

type PreferenceOrderingPair<K1 extends string, K2 extends string> =
  K1 extends Head<K2> ? [K1, HeadRest<K2>[]] : never;
type PreferenceGroupOrdering<
  G extends PreferenceGroup,
  K extends keyof G = keyof G,
> = (K extends string ? PreferenceOrderingPair<K, NestedKeys<G>> : never)[];
type PreferenceGroupOrderingByPrefix<
  P extends PreferencesGroupPrefixKeys | undefined,
> = P extends undefined
  ? PreferenceGroupOrdering<Preferences>
  : PreferenceGroupOrdering<Get<Preferences, Exclude<P, undefined>>>;

export type FlattenedPreferenceGroup<G extends PreferenceGroup> = {
  [key in NestedKeys<G>]: ResolvePreference<G, key>;
};
export type FlattenedPreferences = FlattenedPreferenceGroup<Preferences>;
type FlattenedCategoryPreferenceGroup<G extends PreferenceGroup> = {
  [key in keyof G]: G[key] extends PreferenceGroup
    ? FlattenedPreferenceGroup<G[key]>
    : G[key];
};

type PreferenceDataMap<Key extends PreferenceKeys> = {
  depends?: Partial<{
    [key in Exclude<PreferenceKeys, Key>]:
      | Get<Preferences, key>
      | Get<Preferences, key>[]
      | ((value: Get<Preferences, key>) => boolean);
  }>;
  permission?: Permission;
};

type PreferenceGroupDataMap<G> = {
  __ordering?: (keyof G)[];
  permission?: Permission;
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
  granted: Ref<boolean>;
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
  if (
    (group[key] !== undefined && typeof entry !== "object") ||
    (group[key] === undefined && entry === undefined)
  ) {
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
      } else if (typeof value !== typeof defValue && defValue !== undefined) {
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

function extractKey<K extends string>(key: K): Tail<K> {
  return key.split(".").reverse()[0] as Tail<K>;
}

function resolvePreference<
  G extends { [key: string]: unknown },
  K extends NestedKeys<G>,
>(key: K, group: G): { [key in Tail<K>]: Preference } {
  const [head, ...remainder] = (key as string).split(".");
  const tail = remainder.join(".") as Tail<K>;
  if (tail === undefined || tail === "") {
    return group as { [key in Tail<K>]: Preference };
  } else {
    return resolvePreference(
      tail,
      group[head] as { [key: string]: unknown },
    ) as { [key in Tail<K>]: Preference };
  }
}

function resolveGroup<
  G extends { [key: string]: unknown },
  K extends Exclude<PrefixKeys<G>, number>,
>(key: K, group: G): Get<G, K> {
  const [head, ...remainder] = (key as string).split(".");
  const tail = remainder.join(".");
  if (tail === undefined || tail === "") {
    return group[head] as Get<G, K>;
  } else {
    return resolveGroup(tail, group[head] as { [key: string]: unknown }) as Get<
      G,
      K
    >;
  }
}

function resolveParentGroups<
  G extends { [key: string]: unknown },
  K extends Exclude<PrefixKeys<G>, number>,
>(key: K, group: G): ParentGroups<G, K> {
  const [head, ...remainder] = (key as string).split(".");
  const tail = remainder.join(".");
  const prefixes = remainder.slice(0, -1).reduce(
    (acc, cur) => {
      const last = acc[acc.length - 1];
      return [...acc, `${last}.${cur}`];
    },
    [head],
  );

  if (tail === undefined || tail === "") {
    return [];
  } else {
    return [
      ...prefixes.map((p) =>
        resolveGroup(p as Exclude<PrefixKeys<G>, number>, group),
      ),
    ] as ParentGroups<G, K>;
  }
}

// ------------------------ preferences store -------------------------------------

export const usePreferences = defineStore("preferences", () => {
  const preferences = useLocalStorage("preferences", defaultPreferences, {
    mergeDefaults: (loaded, def) => {
      const preferences = validatePreferences(loaded, def);
      if (preferences._meta.version < defaultPreferences._meta.version) {
        arrayRange(
          Math.max(1, preferences._meta.version),
          defaultPreferences._meta.version,
        ).forEach((i) => {
          info("preferences", `applying migration ${i}`);
          preferenceMigrations[i](preferences);
        });
      }
      return preferences;
    },
  });

  const state = { preferences };
  const $auth = useAuth();

  // actions
  function get<K extends PreferenceKeys>(
    key: K,
    def: Get<Preferences, K>,
  ): Get<Preferences, K> {
    // Check wether a permission is required and if not granted, return default.
    const permission = flattenedMetadata.value[key]?.permission;
    if (permission !== undefined && !$auth[permission]) {
      return def;
    }
    const value =
      resolvePreference(key, preferences.value as Preferences)[
        extractKey(key)
      ] ?? def;
    if ((value === undefined || value === null) && value !== def) {
      throw `Key ${key} does not exist in the preferences`;
    }
    return value as Get<Preferences, K>;
  }

  function getUnchecked<K extends PreferenceKeys>(
    key: K,
  ): Get<Preferences, K> | undefined | null {
    // Check wether a permission is required and if not granted, return null.
    const permission = flattenedMetadata.value[key]?.permission;
    if (permission !== undefined && !$auth[permission]) {
      return null;
    }
    const value = resolvePreference(key, preferences.value as Preferences)[
      extractKey(key)
    ];
    return value as Get<Preferences, K> | undefined | null;
  }

  function isPrefix(prefix: string): prefix is PreferencesGroupPrefixKeys {
    return (
      resolveGroup(prefix as PreferencesGroupPrefixKeys, defaultPreferences) !==
      undefined
    );
  }

  function set<K extends PreferenceKeys>(key: K, value: Get<Preferences, K>) {
    // Check wether a permission is required and if not granted, return null.
    const permission = flattenedMetadata.value[key]?.permission;
    if (permission !== undefined && !$auth[permission]) {
      return;
    }
    resolvePreference(key, preferences.value as Preferences)[extractKey(key)] =
      value;
  }

  function getPreferenceMetadata<Key extends PreferenceKeys>(
    key: Key,
  ): FlattenedPreferenceMetadatas[Key] {
    const value = resolvePreference(key, preferences.value as Preferences)[
      extractKey(key)
    ];
    return value as FlattenedPreferenceMetadatas[Key];
  }

  function getPrefixFlattenedCategories<P extends PreferencePrefixKeys | "">(
    prefix: P,
    preferences: PreferenceGroup = state.preferences.value,
  ): FlattenedCategoryPreferenceGroup<
    P extends "" ? Preferences : Get<Preferences, Exclude<P, "">>
  > {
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
    const group =
      prefix === "" ? preferences : resolveGroup(prefix, preferences)!;
    const entries = Object.entries(group);
    return entries.reduce(
      (acc, [key, entry]) => {
        const _key = key as Head<NestedKeys<typeof group>>;
        if (isGroupOf(group as PreferenceGroup, _key, entry)) {
          return {
            ...acc,
            [_key]: flatten(entry as Preferences[GroupKeys<Preferences>]),
          };
        } else {
          return { ...acc, [_key]: entry };
        }
      },
      {} as FlattenedCategoryPreferenceGroup<
        P extends "" ? Preferences : Get<Preferences, Exclude<P, "">>
      >,
    );
  }

  function getPrefixFlattenedMetadata<P extends PreferencePrefixKeys | "">(
    prefix: P,
  ) {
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
    if (prefix === "") {
      return flatten("", defaultPreferences, preferenceMetadata);
    } else {
      const group = resolveGroup(prefix, defaultPreferences);
      if (typeof group !== "object") {
        return undefined;
      } else {
        return flatten(
          prefix,
          group,
          resolveGroup(prefix, preferenceMetadata) as NestedPreferenceDataMap<
            P,
            typeof group
          >,
        );
      }
    }
  }

  function getPrefixFlattenedCategoriesOrdering<
    P extends PreferencesGroupPrefixKeys | undefined,
  >(prefix?: P): PreferenceGroupOrderingByPrefix<P> {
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
    if (prefix === undefined) {
      const preferenceGroup: Preferences = defaultPreferences;
      const metadataGroup: PreferenceMetadata = preferenceMetadata;
      const ordering =
        metadataGroup.__ordering ?? Object.keys(defaultPreferences);
      return ordering
        .map((key) => {
          const _key = key as keyof typeof preferenceGroup;
          if (typeof preferenceGroup[_key] === "object") {
            return [
              _key,
              flattenedOrdering(
                preferenceGroup[_key] as Get<
                  Preferences,
                  Exclude<P, undefined>
                >,
                metadataGroup
                  ? // @ts-ignore
                    metadataGroup[_key as string]
                  : undefined /* TODO: Improve this type cast */,
              ),
            ];
          } else {
            return [_key, [_key]];
          }
        })
        .filter(
          (entry) => entry.length > 0 && entry[1].length > 0,
        ) as PreferenceGroupOrderingByPrefix<P>;
    } else {
      const preferenceGroup = resolveGroup<Preferences, Exclude<P, undefined>>(
        prefix as Exclude<P, undefined>,
        defaultPreferences,
      );
      const metadataGroup = resolveGroup(prefix, preferenceMetadata) as
        | PreferenceGroupDataMap<typeof preferenceGroup>
        | undefined;
      const ordering =
        metadataGroup?.__ordering ?? Object.keys(preferenceGroup);
      const result = ordering
        .map((key) => {
          const _key = key as keyof typeof preferenceGroup;
          if (typeof preferenceGroup[_key] === "object") {
            return [
              _key,
              flattenedOrdering(
                preferenceGroup[_key] as Get<
                  Preferences,
                  Exclude<P, undefined>
                >,
                metadataGroup
                  ? // @ts-ignore
                    metadataGroup[_key as string]
                  : undefined /* TODO: Improve this type cast */,
              ) as NestedKeys<Get<Preferences, Exclude<P, undefined>>>[],
            ];
          } else {
            return [_key, [_key]];
          }
        })
        .filter(
          (entry) =>
            entry.length > 0 &&
            (entry[1] as NestedKeys<Get<Preferences, Exclude<P, undefined>>>[])
              .length > 0,
        ) as PreferenceGroupOrderingByPrefix<P>;
      return result;
    }
  }

  const actions = {
    get,
    getUnchecked,
    isPrefix,
    set,
    getPreferenceMetadata,
    getPrefixFlattenedCategories,
    getPrefixFlattenedMetadata,
    getPrefixFlattenedCategoriesOrdering,
  };

  // getters
  const flattenedCategoriesOrdering = computed(() =>
    getPrefixFlattenedCategoriesOrdering(),
  );

  const flattenedCategories = computed(() =>
    getPrefixFlattenedCategories("", preferences.value),
  );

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
    // This is a flattened representation of the hierarchy with the exception of the last hierarchy layer
    // TODO: This needs a valid type
    const nearFlattened = entries.reduce((acc, [key, entry]) => {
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
    }, {});
    const flattenedEntries = Object.entries(nearFlattened).flatMap(
      ([key, value]) => {
        if (typeof value === "object") {
          return Object.entries(value as object).map(([k, v]) => [
            `${key}.${k}`,
            v,
          ]);
        } else {
          return [[key, value]];
        }
      },
    );
    return Object.fromEntries(
      flattenedEntries,
    ) as FlattenedPreferenceGroup<Preferences>;
  });

  const flattenedMetadata = computed(
    () =>
      getPrefixFlattenedMetadata("") as FlattenedPreferenceMetadataGroup<
        "",
        Preferences
      >,
  );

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
      const granted: Ref<boolean> = computed(() => {
        for (const parent of resolveParentGroups(key, preferenceMetadata)) {
          if (parent?.permission !== undefined && !$auth[parent.permission]) {
            return false;
          }
        }

        const permission = flattenedMetadata.value[key]?.permission;
        return permission === undefined || $auth[permission];
      });
      const enabled: Ref<boolean> = computed(() => {
        if (flattenedMetadata.value[key]?.depends === undefined) {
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

      // For Future reactivity insanity:
      // The reactivity is preserved, flattened is calculated once and keeps the reactivity of the original preference hierarchy intact.
      // Therefore all these computed values are sane and reactive on changes.
      //
      // Wasted hours debugging because a ! was missing:
      //   ~ 10 hours on 30/04/2026 and 01/05/2026 ~ Patrick
      const value = computed({
        get() {
          if (!granted.value || !enabled.value) {
            return flattenedDefaults.value[key];
          }
          return flattened.value[key];
        },
        set(value) {
          // The permission check for setting the preference is happening in the set call.
          set(key, value);
        },
      });
      return {
        ...acc,
        [`${key}.value`]: value,
        [`${key}.enabled`]: enabled,
        [`${key}.granted`]: granted,
      };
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
