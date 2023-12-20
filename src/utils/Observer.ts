export type Listener<T> = (value: T) => void;

/**
 * An Observable notifies all registered listeners if the contained value changes.
 * The Observable uses a set, therefore duplications are not possible.
 *
 * @typeParam T - The type of the observed value
 *
 * @example
 * A typical way to use an Observable:
 * ```
 * let t: Observable<number> = new Observable(10)
 * t.watch(value => console.log("received new number", value))
 * t.set(0)
 * for (let i = 0; i < 4; i++) {
 *   t.update(value => value + i)
 * }
 * // Prints:
 * // 0
 * // 0
 * // 1
 * // 3
 * // 6
 * ```
 *
 * @author Patrick Schneider
 */
export class Observable<T> {
  value: T;
  listeners: Set<Listener<T>>;

  /**
   * @param init an optional starting value
   * @param listeners an optional set of listeners to begin with. Those listeners may receive undefined.
   */
  public constructor(init: T, listeners?: Set<Listener<T>>) {
    this.value = init;
    this.listeners = listeners ?? new Set();
  }

  #notify = () => {
    for (const listener of this.listeners) {
      listener(this.value);
    }
  };

  /**
   * @param value The new value to be set. May be null
   */
  public set(value: T) {
    this.value = value;
    this.#notify();
  }

  /**
   * @returns The current value. May be null
   */
  public get(): T {
    return this.value;
  }

  /**
   * @param updater A function which transforms the given value to another value
   * @returns this observable for chaining
   */
  public update(updater: (value: T) => T): Observable<T> {
    this.value = updater(this.value);
    this.#notify();
    return this;
  }

  /**
   * Attach a new listener.
   * @param listener A listener to be notified on changes to the value
   */
  public attach(listener: Listener<T>) {
    this.listeners.add(listener);
  }

  /**
   * Detach a listener. This will prevent the listener from receiving any more updates.
   * @param listener The listener to be removed
   * @returns wether the listener was found
   */
  public detach(listener: Listener<T>): boolean {
    return this.listeners.delete(listener);
  }
}

/**
 * This class represents an observable value which also gets saved and loaded from a Storage.
 *
 * @inheritdoc
 */
export class StoredObservable<T> extends Observable<T> {
  #key: string;
  #storage: () => Storage | undefined;

  /**
   * @param key The key used to store the observed value in the storage.
   * @param initial The initial value.
   * @param storage The Storage to be used to save the value.
   * @param buildFromLoadedData A function to build a new Observable given the saved data.
   * @param extractData A function which given the current value retrieves all data which should be saved.
   */
  public constructor(
    key: string,
    initial: T,
    storage: () => Storage | undefined,
    buildFromLoadedData: (loaded: unknown) => T,
    extractData: (value: T) => unknown,
  ) {
    const st = storage();
    const saved = st?.getItem(key) ?? undefined;
    let data;
    if (saved == undefined) {
      data = initial;
    } else {
      const init: T = JSON.parse(saved, (key, entry) => {
        if (typeof entry === "object" && entry !== null) {
          if (entry.dataType === "Map") {
            return new Map(entry.value);
          }
        }
        return entry;
      });
      data = buildFromLoadedData(init);
    }
    super(data);
    this.#storage = storage;
    super.attach((value) => {
      const storage = this.#storage();
      if (storage == undefined) {
        return;
      }
      storage.setItem(
        this.#key,
        JSON.stringify(extractData(value), (key, entry) => {
          if (entry instanceof Map) {
            return {
              dataType: "Map",
              value: [...entry],
            };
          } else {
            return entry;
          }
        }),
      );
    });
    this.#key = key;
  }
}
