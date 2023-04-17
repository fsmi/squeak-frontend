import { Ref } from "nuxt/dist/app/compat/capi";
import { StoredObservable } from "~/composables/Observer";
import { Deposit, Document } from "~/model/generated/graphql";
import { DeepPick } from "~/utils/DeepPick";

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

export type PartialDocument = DeepPick<
  Document,
  | "id"
  | "public"
  | "rating"
  | "downloadable"
  | "file"
  | "semester"
  | "numPages"
  | "type"
  | "examiners.displayName"
  | "lectures.displayName"
>;

export type PartialDeposit = Pick<Deposit, "id" | "tag" | "value">;

interface CartInterior {
  documents: Map<string, PartialDocument>;
  deposits: Map<string, PartialDeposit>;
  orders: string[];
}

class Cart extends StoredObservable<Ref<CartInterior>> {
  static #instance: Cart;

  private static default(): CartInterior {
    return {
      documents: new Map<string, PartialDocument>(),
      deposits: new Map<string, PartialDeposit>(),
      orders: [],
    };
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
      ref(Cart.default()),
      () => window?.localStorage,
      (loadedValue) => ref(loadedValue),
      (v) => v.value
    );

    Cart.#instance = this;
  }

  /**
   * Checks whether a given document is stored inside the cart.
   * @param id the document to be checked.
   * @returns `true` if the document is in the cart.
   */
  public hasDocument(id: string): boolean {
    return this.get().value.documents.has(id);
  }

  /**
   * Add one or multiple documents to the cart.
   * @param entries the documents to be added.
   */
  public addDocument(...documents: PartialDocument[]) {
    this.update((state) => {
      documents.forEach((document) => {
        state.value.documents.set(document.id, document);
      });

      this.set(state);
      return state;
    });
  }

  /**
   * Remove a single document.
   * @param id the document to be deleted.
   */
  public removeDocument(id: string) {
    this.update((state) => {
      state.value.documents.delete(id);

      return state;
    });
  }

  /**
   * Checks whether a given document is stored inside the cart.
   * @param id the document to be checked.
   * @returns `true` if the document is in the cart.
   */
  public hasDeposit(id: string): boolean {
    return this.get().value.deposits.has(id);
  }

  /**
   * Add one or multiple documents to the cart.
   * @param entries the documents to be added.
   */
  public addDeposit(...deposits: PartialDeposit[]) {
    this.update((state) => {
      deposits.forEach((deposit) => {
        state.value.deposits.set(deposit.id, deposit);
      });

      return state;
    });
  }

  /**
   * Remove a single document.
   * @param entry the document to be deleted.
   */
  public removeDeposit(id?: string) {
    this.update((state) => {
      if (id != null) state.value.deposits.delete(id);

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
  public addOrder([id, documents]: [string, PartialDocument[]]) {
    this.update((interior) => {
      interior.value.orders.push(id);
      return interior;
    });
    this.addDocument(...documents);
  }

  /**
   * Checks whether a given order is stored inside the cart.
   * @param id the order to be checked.
   * @returns `true` if the order is in the cart.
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
