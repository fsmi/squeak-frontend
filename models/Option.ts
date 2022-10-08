
export class Optional<T> {
  #value: T | undefined;

  public constructor(value?: T) {
    this.#value = value!! ? value : undefined;
  }

  public get(): T | undefined {
    return this.#value;
  }

  public set(value: T | undefined) {
    this.#value = value;
  }

  public update(updater: (value: T) => T): Optional<T> {
    this.#value = updater(this.#value);
    return this;
  }
}