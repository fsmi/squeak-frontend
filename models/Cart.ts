import { Ref } from "nuxt/dist/app/compat/capi";
import { StoredObservable } from "./Observer";

const CART_KEY = "documentSelection";

/**
 * The cart stores the selected documents of a user.
 * It automatically shares the selection across all modules and saves and loads its content from the localstorage of the browser,
 * therefore survives refreshes.
 * It may savely be used during SSR, however the selection does not get saved due to the lack of a localstorage on the server.
 *
 * As the cart is unique among all pages, it is a Singleton.
 *
 * @author Patrick Schneider
 */
export class Cart extends StoredObservable<Ref<string[]>> {
  static #instance: Cart;

  /**
   * Retreive the instance of the cart.
   * @returns the one and only instance
   */
  public static instance(): Cart {
    return Cart.#instance || new Cart();
  }

  private constructor() {
    super(
      CART_KEY,
      () => (!process.server ? window.localStorage : undefined),
      (state) => JSON.stringify(state.value),
      (data) =>
        useState<string[]>(CART_KEY, () => (data!! ? JSON.parse(data) : []))
    );
    Cart.#instance = this;
  }

  /**
   * Checks wether a given document is stored inside the cart.
   * @param entry the document to be checked.
   * @returns `true` iff the document is in the cart.
   */
  public has(entry: string): boolean {
    return this.get().value.includes(entry);
  }

  /**
   * Add one or multiple documents to the cart.
   * @param entries the documents to be added.
   */
  public add(...entries: string[]) {
    this.update((state) => {
      state.value.push(...entries);
      return state;
    });
  }

  /**
   * Remove a single document.
   * @param entry the document to be deleted.
   */
  public delete(entry: string) {
    this.update((state) => {
      state.value = state.value.filter((e) => e != entry);
      return state;
    });
  }
}
