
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
}