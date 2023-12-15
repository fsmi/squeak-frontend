type Head<T extends string> = T extends `${infer First}.${string}` ? First : T;
type Tail<T extends string> = T extends `${string}.${infer Rest}`
  ? Rest
  : never;

type KeysOfType<T, U> = { [K in keyof T]: T[K] extends U ? K : never }[keyof T];
type RequiredKeys<T> = Exclude<
  KeysOfType<T, Exclude<T[keyof T], undefined>>,
  undefined
>;
type OptionalKeys<T> = Exclude<keyof T, RequiredKeys<T>>;

type DeepPickInternal<
  T extends object,
  K extends string,
  P extends keyof T & Head<K>,
> =
  //Check if type is an Array
  T[P] extends readonly unknown[]
    ? DeepPick<T[P][number], Tail<Extract<K, `${P}.${string}`>>>[]
    : DeepPick<T[P], Tail<Extract<K, `${P}.${string}`>>>;

//Recursively extract types.
// e.g. DeepPick<Lecture, "aliases" | "faculty.id">
export type DeepPick<T, K extends string> = T extends object
  ? {
      // For all optional parameters add '?'
      [P in Head<K> & OptionalKeys<T> & keyof T]?: DeepPickInternal<T, K, P>;
    } & {
      [P in Head<K> & RequiredKeys<T> & keyof T]: DeepPickInternal<T, K, P>;
    }
  : T;
