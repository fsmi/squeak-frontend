import { Ref } from "nuxt/dist/app/compat/capi";
import { StoredObservable } from "./Observer";

const CART_KEY = "documentSelection";

export class Cart extends StoredObservable<Ref<string[]>> {
  static #instance: Cart;

  public static instance(init?: string[]): Cart {
      return Cart.#instance!! ? Cart.#instance : new Cart(init);
  }

  private constructor(init: string[]) {
    super(
      CART_KEY, 
      () => !process.server ? window.localStorage : undefined, 
      value => JSON.stringify(value.get().value),
      data => useState<string[]>(CART_KEY, () => data!! ? JSON.parse(data) : init!! ? init : [])
    );
    Cart.#instance = this;
  }

  public has(entry: string): boolean {
    return super.get().value.includes(entry);
  }

  public add(...entries: Array<string>) {
    super.update(opt => opt.update(state => {
      state.value.push(...entries);
      return state;
    }));
  }

  public delete(entry: string) {
    super.update(opt => opt.update(state => {
      state.value = state.value.filter(e => e != entry);
      return state;
    }))
  }
}