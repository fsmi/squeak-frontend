import { Optional } from "./Option";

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
  #value: Optional<T>
  #listeners: Set<Listener<Optional<T>>>;

  /**
   * @param init an optional starting value
   * @param listeners an optional set of listeners to begin with. Those listeners receive an `Optional<T>` to emphasize the possibility of `null` or `undefined`
   */
  public constructor(init?: T, listeners?: Set<Listener<Optional<T>>>) {
    this.#value = new Optional<T>(init);
    this.#listeners = listeners!! ? listeners : new Set();
  }

  #notify = () => {
    for(const listener of this.#listeners) {
      listener(this.#value)
    }
  }

  /**
   * @param value The new value to be set. May be null
   */
  public set(value?: T) {
    this.#value = new Optional<T>(value);
    this.#notify();
  }

  /**
   * @returns The current value. May be null
   */
  public get(): T | undefined {
    return this.#value.get()
  }

  /**
   * @param updater A function which transforms the given value as optional to another value inside an optional
   * @returns this observable for chaining
   */
  public update(updater: (value: Optional<T>) => Optional<T>): Observable<T> {
    this.#value = updater(this.#value);
    this.#notify();
    return this;
  }

  /**
   * Register a new listener.
   * @param listener A listener to be notified on changes which receives the optional value
   */
  public watch(listener: Listener<Optional<T>>) {
    this.#listeners.add(listener);
  }

  /**
   * Stop a listener from receiving any more updates.
   * @param listener The listener to be removed
   * @returns wether the listener was found
   */
  public stop(listener: Listener<Optional<T>>): boolean {
    return this.#listeners.delete(listener)
  }
}

/**
 * This class represents an observable value which also gets saved and loaded from a Storage.
 * 
 * @inheritdoc
 */
export class StoredObservable<T extends Object> extends Observable<T> {
  #key: string;
  #storage: () => Storage;

  /**
   * @param key The key used to store the observed value in the storage.
   * @param storage The Storage to be used to save the value.
   * @param extractData A function which given the current value retreives all data which should be saved.
   * @param buildFromData A function to build a new Observable given the saved data.
   */
  public constructor(
    key: string, 
    storage: () => Storage, 
    extractData: (value: Optional<T>) => string,
    buildFromData: (data: string) => T, 
  ) {
    const st = storage();
    const saved = st!! ? st.getItem(key) : undefined;
    super(buildFromData(saved));
    this.#storage = storage;
    super.watch((value) => {this.#storage().setItem(this.#key, extractData(value))});
    this.#key = key;
  }
}