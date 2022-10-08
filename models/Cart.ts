import { StoredObservable } from "./Observer";

const CART_SYM = Symbol();

export class Cart extends StoredObservable<string[]> {
    public constructor(init?: string[]) {
        super(CART_SYM, window.localStorage, init)
    }
}