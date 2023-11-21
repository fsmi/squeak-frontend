import { useNuxtApp } from "#app";
import { computed, ComputedRef, ref, Ref } from "vue";
import { StoredObservable } from "~/composables/Observer";
import { DocumentType, Scalars } from "~/model/generated/graphql";
import { createOrder } from "~/plugins/cart/createOrderMutation";
import { priceModule } from "~/plugins/cart/getPriceQuery";
import { groupDocuments } from "~/plugins/cart/groupDocuments";
import {
  CartInterior,
  Deposit,
  DocumentGroup,
  PartialDocument,
} from "~/plugins/cart/index";
import { printCartWithTag } from "~/plugins/cart/printCartMutation";
import {
  CART_DEFAULT,
  verifyAndCompleteCartInterior,
} from "~/plugins/cart/validateCart";

const CART_KEY = "cartSelection";

export class Cart extends StoredObservable<Ref<CartInterior>> {
  static #instance: Cart;

  public static default(): CartInterior {
    return JSON.parse(JSON.stringify(CART_DEFAULT));
  }

  /**
   * Retrieve the instance of the cart.
   * @returns the one and only instance
   */
  public static instance(): Cart {
    if (Cart.#instance === undefined) {
      Cart.#instance = new Cart();
    }
    Cart.#instance.#refetchPrices();
    return Cart.#instance;
  }

  private constructor() {
    super(
      CART_KEY,
      ref(Cart.default()),
      () => window?.localStorage,
      (value) => ref(verifyAndCompleteCartInterior(value)),
      (v) => v.value,
    );

    Cart.#instance = this;
  }

  #priceModule = priceModule();
  prices = this.#priceModule.prices;
  #refetchPrices = () =>
    this.#priceModule.refetchPrices(
      this.get().value.deposits.length,
      Object.keys(this.get().value.documents),
      this.get().value.donation,
    );

  /**
   * Checks whether a given document is stored inside the cart.
   * @param ids the document to be checked.
   * @returns `true` if the document is in the cart.
   */
  public hasDocument(...ids: string[]): boolean {
    const documentKeys = Object.keys(this.get().value.documents);
    return ids.every((id) => documentKeys.includes(id));
  }

  /**
   * Add one or multiple documents to the cart.
   * @param documents the documents to be added.
   */
  public addDocument(...documents: PartialDocument[]) {
    this.update((state) => {
      // Add deposits for new oral groups
      documents
        .filter(
          (doc) =>
            doc.type === DocumentType.OralExam ||
            doc.type === DocumentType.OralReexam,
        )
        .forEach((doc) => {
          if (
            !state.value.deposits.find((deposit) =>
              Object.keys(deposit ?? {}).some((lectureId) =>
                doc.lectures.map((le) => le.id).includes(lectureId),
              ),
            )
          ) {
            state.value.deposits.push(
              Object.assign(
                {},
                ...doc.lectures.map((lec) => ({ [lec.id]: lec.displayName })),
              ),
            );
          }
        });
      // Add documents
      documents.forEach((document) => {
        state.value.documents[document.id] = document;
      });

      this.set(state);
      this.#refetchPrices();
      return state;
    });
  }

  /**
   * Removes documents.
   * @param ids the documents to be deleted.
   */
  public removeDocument(...ids: string[]) {
    this.update((state) => {
      ids.forEach((id) => delete state.value.documents[id]);
      this.#refetchPrices();
      return state;
    });
  }

  /**
   * Adds a deposit to the cart
   * @param deposit the deposit
   */
  public addDeposit(deposit: Deposit) {
    if (Object.keys(deposit).length === 0) return;
    this.update((state) => {
      state.value.deposits.push(deposit);
      this.#refetchPrices();
      return state;
    });
  }

  /**
   * Removes a deposit from the cart
   * @param deposit the deposit or its lectureIds to be removed
   */
  public removeDeposit(deposit: Scalars["LectureId"][] | Deposit) {
    const lectureIds = Array.isArray(deposit) ? deposit : Object.keys(deposit);
    this.update((state) => {
      const toRemove = state.value.deposits.find(
        (ids) =>
          JSON.stringify(Object.keys(ids)) === JSON.stringify(lectureIds),
      );
      if (toRemove) {
        state.value.deposits.splice(state.value.deposits.indexOf(toRemove), 1);
        this.set(state);
        this.#refetchPrices();
      }
      return state;
    });
  }

  /**
   * Replaces a deposit
   * @param newDeposit the deposit to be added
   * @param oldDeposit the deposit or its lectureIds to be removed
   */
  public replaceDeposit(
    newDeposit: Deposit,
    oldDeposit?: Scalars["LectureId"][] | Deposit,
  ) {
    if (oldDeposit) {
      this.removeDeposit(oldDeposit);
    }
    this.addDeposit(newDeposit);
  }

  /**
   * Clear the entire cart.
   */
  public clearCart() {
    this.update((interior) => {
      interior.value = Cart.default();
      this.#refetchPrices();
      return interior;
    });
  }

  /**
   * Sets the donation in the cart
   * @param value the new deposit value in euro
   */
  public setDonation(value: string) {
    this.update((interior) => {
      const valueAsNumber = Number(value);
      interior.value.donation =
        Math.floor((valueAsNumber > 0 ? valueAsNumber : 0) * 100) * 1000;
      this.#refetchPrices();
      return interior;
    });
  }

  /**
   * All documents and deposits inside the cart are grouped.
   */
  groupedDocuments: ComputedRef<DocumentGroup[]> = computed(() =>
    groupDocuments(
      [...Object.values(this.get().value.documents)],
      JSON.parse(JSON.stringify(this.get().value.deposits)),
    ),
  );

  /**
   * All documents and deposits inside the cart grouped by the exam type.
   */
    groupedDocumentsByExamType: ComputedRef<{ [Key in DocumentType]?: DocumentGroup[]}> = computed(() => {
      const groups = groupDocuments(
        [...Object.values(this.get().value.documents)],
        JSON.parse(JSON.stringify(this.get().value.deposits)),
        )
      const grouped = groups.reduce<{ [Key in DocumentType]?: DocumentGroup[]}>((acc, val) => {
        if (!acc[val.type]) {
          acc[val.type] = []
        }
        acc[val.type]!!.push(val)
        return acc
      }, {})
      console.log("abd", grouped)
      return grouped
    }
  );

  printCart = async (tag: string): Promise<boolean> => {
    if (!this.prices.value) {
      useNuxtApp().$toast.error(
        useNuxtApp().$i18n.t("cart.printingErrorNoPricesToastMessage"),
      );
      return false;
    }

    return await printCartWithTag(
      tag,
      this.get().value.deposits.map((dep) => Object.keys(dep)),
      this.get().value.donation,
      Object.keys(this.get().value.documents),
      this.prices.value.total,
    );
  };
  saveCart = async (tag: string): Promise<boolean> => {
    if (tag === "") {
      useNuxtApp().$toast.error(
        useNuxtApp().$i18n.t("cart.noEmptyTagToastMessage"),
      );
      return false;
    }
    return createOrder(Object.keys(this.get().value.documents), tag);
  };
}
