
/**
 * An Optional emphasizes the possibility that a value *can* be `null` or `undefined` and should be checked for.
 * @typeParam T - The value to store
 * @author Patrick Schneider  
 */
export class Optional<T> {
  #value: T | undefined;

  /**
   * @param value The value to be stored, may be `null` or `undefined`.
   */
  public constructor(value?: T) {
    this.#value = value!! ? value : undefined;
  }

  public get(): T | undefined {
    return this.#value;
  }

  public set(value: T | undefined) {
    this.#value = value;
  }

  /**
   * @param updater A function to transform the stored value to another value.
   * @returns the optional itself for chaining
   */
  public update(updater: (value: T) => T): Optional<T> {
    this.#value = updater(this.#value);
    return this;
  }
}