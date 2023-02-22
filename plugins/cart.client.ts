import { defineNuxtPlugin, useState } from "#app";
import { Ref } from "nuxt/dist/app/compat/capi";
import { StoredObservable } from "~/composables/Observer";

const CART_KEY = "cartSelection";

/**
 * The cart stores the selected documents of a user.
 * It automatically shares the selection across all modules and saves and loads its content from the localstorage of the browser,
 * therefore survives refreshes.
 * It may safely be used during SSR, however the selection does not get saved due to the lack of a localstorage on the server.
 *
 * As the cart is unique among all pages, it is a Singleton.
 *
 * @author Patrick Schneider
 */

interface CartInterior {
  documents: string[];
  deposits: string[];
  orders: string[];
}

class Cart extends StoredObservable<Ref<CartInterior>> {
  static #instance: Cart;

  private static default(): CartInterior {
    return { documents: [], deposits: [], orders: [] };
  }

  /**
   * Retrieve the instance of the cart.
   * @returns the one and only instance
   */
  public static instance(): Cart {
    return Cart.#instance || new Cart();
  }

  private constructor() {
    super(
      CART_KEY,
      () => window.localStorage,
      (state) => JSON.stringify(state.value),
      (data) =>
        useState<CartInterior>(CART_KEY, () =>
          data ? JSON.parse(data) : Cart.default()
        )
    );
    Cart.#instance = this;
  }

  /**
   * Checks whether a given document is stored inside the cart.
   * @param entry the document to be checked.
   * @returns `true` iff the document is in the cart.
   */
  public hasDocument(entry: string): boolean {
    return this.get().value.documents.includes(entry);
  }

  /**
   * Add one or multiple documents to the cart.
   * @param entries the documents to be added.
   */
  public addDocument(...entries: string[]) {
    this.update((state) => {
      state.value.documents.push(...entries);
      return state;
    });
  }

  /**
   * Remove a single document.
   * @param entry the document to be deleted.
   */
  public removeDocument(entry: string) {
    this.update((state) => {
      state.value.documents = state.value.documents.filter((e) => e != entry);
      return state;
    });
  }

  /**
   * Checks whether a given document is stored inside the cart.
   * @param entry the document to be checked.
   * @returns `true` iff the document is in the cart.
   */
  public hasDeposit(entry: string): boolean {
    return this.get().value.deposits.includes(entry);
  }

  /**
   * Add one or multiple documents to the cart.
   * @param entries the documents to be added.
   */
  public addDeposit(...entries: string[]) {
    this.update((state) => {
      state.value.deposits.push(...entries);
      return state;
    });
  }

  /**
   * Remove a single document.
   * @param entry the document to be deleted.
   */
  public removeDeposit(entry?: string) {
    this.update((state) => {
      if (entry)
        state.value.deposits = state.value.deposits.filter((e) => e != entry);
      return state;
    });
  }

  /**
   * Clear the entire cart.
   */
  public clearCart() {
    this.update((interior) => {
      interior.value = Cart.default();
      return interior;
    });
  }

  /**
   * Add an order to the cart and save the order id.
   * @param id the id which identifies the order.
   * @param documents all documents included in this order.
   */
  public addOrder([id, documents]: [string, string[]]) {
    this.update((interior) => {
      interior.value.orders.push(id);
      return interior;
    });
    this.addDocument(...documents);
  }

  /**
   * Checks whether a given order is stored inside the cart.
   * @param id the order to be checked.
   * @returns `true` iff the order is in the cart.
   */
  public hasOrder(id: string): boolean {
    return this.get()?.value.orders.includes(id) ?? false;
  }
}

export default defineNuxtPlugin(() => {
  return {
    provide: {
      useCart: Cart.instance(),
    },
  };
});
