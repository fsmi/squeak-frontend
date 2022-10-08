import { Optional } from "./Option";

export type Listener<T> = (value: T) => void;

export class Observable<T, A extends Iterable<Listener<Optional<T>>> = Array<Listener<Optional<T>>>> {
    #value: Optional<T>
    #listeners: A

    public constructor(init?: T) {
        this.#value = new Optional<T>(init);
    }

    #notify = () => {
        for(const listener of this.#listeners) {
            listener(this.#value)
        }
    }

    public set(value?: T) {
        this.#value = new Optional<T>(value);
        this.#notify()
    }

    public get(): T | undefined {
        return this.#value.get()
    }

    public update(updater: (value: Optional<T>) => Optional<T>) {
        this.#value = updater(this.#value);
        this.#notify
    }
}

export class StoredObservable<T extends Object> extends Observable<T> {
    #SYM: Symbol;
    #storage: Storage;

    public constructor(SYM: Symbol, storage: Storage, init?: T) {
        if (init!!) {
            super(init);
        } else {
            const saved = storage.getItem(SYM.toString());
            if (saved!!) {
                super(JSON.parse(saved));
            } else {
                super(undefined);
            }
        } 
        this.#SYM = SYM;
        this.#storage = storage;
    }
    
    public override set(value?: T): void {
        super.set(value);
        this.#storage.setItem(this.#SYM.toString(), JSON.stringify(value));
    }

    public override update(updater: (value: Optional<T>) => Optional<T>): void {
        super.update(updater);
        this.#storage.setItem(this.#SYM.toString(), JSON.stringify(super.get()))
    }
}