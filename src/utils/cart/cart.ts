import { computed, ref, type ComputedRef, type Ref } from "vue";
import { StoredObservable } from "@/utils/Observer";
import { DocumentType, type Scalars } from "@/model/generated/graphql";
import { createOrder } from "@/utils/cart/createOrderMutation";
import { priceModule } from "@/utils/cart/getPriceQuery";
import { groupDocuments } from "@/utils/cart/groupDocuments";
import type {
  CartInterior,
  Deposit,
  DocumentGroup,
  PartialDocument,
} from "@/utils/cart/index";
import { printCartWithTag } from "@/utils/cart/printCartMutation";
import {
  CART_DEFAULT,
  verifyAndCompleteCartInterior,
} from "@/utils/cart/validateCart";

const CART_KEY = "cartSelection";

export class Cart extends StoredObservable<CartInterior> {

  public static default(): CartInterior {
    return JSON.parse(JSON.stringify(CART_DEFAULT));
  }

  public constructor() {
    super(
      CART_KEY,
      Cart.default(),
      () => window?.localStorage,
      (value) => verifyAndCompleteCartInterior(value),
      (v) => v,
    );
  }

  #priceModule = priceModule();
  prices = this.#priceModule.prices;
  #refetchPrices = () =>
    this.#priceModule.refetchPrices(
      super.get().deposits.length,
      Object.keys(super.get().documents),
      super.get().donation,
    );

  /**
   * Checks whether a given document is stored inside the cart.
   * @param ids the document to be checked.
   * @returns `true` if the document is in the cart.
   */
  public hasDocument(...ids: string[]): boolean {
    const documentKeys = Object.keys(super.get().documents);
    return ids.every((id) => documentKeys.includes(id));
  }

  /**
   * Add one or multiple documents to the cart.
   * @param documents the documents to be added.
   */
  public addDocument(...documents: PartialDocument[]) {
    super.update((state) => {
      // Add deposits for new oral groups
      documents
        .filter(
          (doc) =>
            doc.type === DocumentType.OralExam ||
            doc.type === DocumentType.OralReexam,
        )
        .forEach((doc) => {
          if (
            !state.deposits.find((deposit) =>
              Object.keys(deposit ?? {}).some((lectureId) =>
                doc.lectures.map((le) => le.id).includes(lectureId),
              ),
            )
          ) {
            state.deposits.push(
              Object.assign(
                {},
                ...doc.lectures.map((lec) => ({ [lec.id]: lec.displayName })),
              ),
            );
          }
        });
      // Add documents
      documents.forEach((document) => {
        state.documents[document.id] = document;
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
    super.update((state) => {
      ids.forEach((id) => delete state.documents[id]);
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
    super.update((state) => {
      state.deposits.push(deposit);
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
    super.update((state) => {
      const toRemove = state.deposits.find(
        (ids) =>
          JSON.stringify(Object.keys(ids)) === JSON.stringify(lectureIds),
      );
      if (toRemove) {
        state.deposits.splice(state.deposits.indexOf(toRemove), 1);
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
    super.update((interior) => {
      interior = Cart.default();
      this.#refetchPrices();
      return interior;
    });
  }

  /**
   * Sets the donation in the cart
   * @param value the new deposit value in euro
   */
  public setDonation(value: string) {
    super.update((interior) => {
      const valueAsNumber = Number(value);
      interior.donation =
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
      [...Object.values(super.get().documents)],
      JSON.parse(JSON.stringify(super.get().deposits)),
    ),
  );

  /**
   * All documents and deposits inside the cart grouped by the exam type.
   */
  groupedDocumentsByExamType: ComputedRef<{
    [Key in DocumentType]?: DocumentGroup[];
  }> = computed(() => {
    const groups = groupDocuments(
      [...Object.values(super.get().documents)],
      JSON.parse(JSON.stringify(super.get().deposits)),
    );
    return groups.reduce<{ [Key in DocumentType]?: DocumentGroup[] }>(
      (acc, val) => {
        return {
          ...acc,
          [val.type]: [...(acc[val.type] ?? []), val],
        };
      },
      {},
    );
  });

  printCart = async (tag: string): Promise<boolean> => {
    if (!this.prices) {
      // useNuxtApp().$toast.error(
      //   useNuxtApp().$i18n.t("cart.printingErrorNoPricesToastMessage"),
      // );
      return false;
    }

    return await printCartWithTag(
      tag,
      super.get().deposits.map((dep) => Object.keys(dep)),
      super.get().donation,
      Object.keys(super.get().documents),
      this.prices.value?.total ?? 0,
    );
  };
  saveCart = async (tag: string): Promise<boolean> => {
    if (tag === "") {
      // useNuxtApp().$toast.error(
      //   useNuxtApp().$i18n.t("cart.noEmptyTagToastMessage"),
      // );
      return false;
    }
    return createOrder(Object.keys(super.get().documents), tag);
  };
}
