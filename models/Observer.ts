import { Optional } from "./Option";

export type Listener<T> = (value: T) => void;

export class Observable<T> {
  #value: Optional<T>
  #listeners: Set<Listener<Optional<T>>>;

  public constructor(init?: T, listeners?: Set<Listener<Optional<T>>>) {
    this.#value = new Optional<T>(init);
    this.#listeners = listeners!! ? listeners : new Set();
  }

  #notify = () => {
    for(const listener of this.#listeners) {
      listener(this.#value)
    }
  }

  public set(value?: T) {
    this.#value = new Optional<T>(value);
    this.#notify();
  }

  public get(): T | undefined {
    return this.#value.get()
  }

  public update(updater: (value: Optional<T>) => Optional<T>): Observable<T> {
    this.#value = updater(this.#value);
    this.#notify();
    return this;
  }

  public watch(listener: Listener<Optional<T>>) {
    this.#listeners.add(listener);
  }

  public stop(listener: Listener<Optional<T>>): boolean {
    return this.#listeners.delete(listener)
  }
}

export class StoredObservable<T extends Object> extends Observable<T> {
  #key: string;
  #storage: () => Storage;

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