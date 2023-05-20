import { defineNuxtPlugin, useNuxtApp } from "#app";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { Ref } from "nuxt/dist/app/compat/capi";
import { ComputedRef, computed } from "vue";
import { StoredObservable } from "~/composables/Observer";
import { toastError, useCatchError } from "~/composables/ResultWrapper";
import { graphql } from "~/model/generated";
import {
  Document,
  DocumentType,
  GetPriceQueryVariables,
  Lecture,
  Prices,
  Scalars,
} from "~/model/generated/graphql";
import {
  getCombinedNameString,
  moneyValueToString,
} from "~/utils/DataParsingService";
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
  | "lectures.id"
>;

type LectureId = Scalars["LectureId"];
// One Deposit maps LectureIds to LectureNames.
type Deposit = { [key: LectureId]: Lecture["displayName"] };

interface CartInterior {
  documents: Map<string, PartialDocument>;
  deposits: Deposit[];
  donation: Scalars["Money"];
}

export interface DocumentGroup {
  name: string;
  type: DocumentType;
  documents: PartialDocument[];
  deposit?: Deposit;
}

class Cart extends StoredObservable<Ref<CartInterior>> {
  static #instance: Cart;

  #getPriceQuery = useQuery(
    graphql(`
      query getPrice(
        $numDeposits: Int!
        $documentIds: [DocumentId!]!
        $donation: Money!
      ) {
        config {
          price {
            perOralExamDeposit
          }
        }
        price(
          numOralExamDeposits: $numDeposits
          documentIds: $documentIds
          donation: $donation
        ) {
          __typename
          ... on Prices {
            exams
            deposits
            donation
            total
          }
          ... on Error {
            msg
            errorCode
          }
        }
      }
    `),
    <GetPriceQueryVariables>{
      numDeposits: 0,
      documentIds: [],
      donation: 0,
    }
  );

  #refetchPrices = () =>
    this.#getPriceQuery
      .refetch({
        numDeposits: this.get().value.deposits.length,
        documentIds: [...this.get().value.documents.keys()],
        donation: this.get().value.donation,
      })
      ?.then((result) =>
        useCatchError(result, (data) => {
          if (data.price.__typename === "Prices") return;
          useNuxtApp().$toast.error(
            `${data.price.errorCode}: ${data.price.msg}`
          );
        })
      );

  /**
   * Returns the prices, which were calculated by the server.
   * Returns undefined, when the calculation is pending.
   * Returns null if the prices couldn't be fetched.
   */
  prices = computed<Omit<Prices, "__typename"> | null | undefined>(() =>
    this.#getPriceQuery.loading.value
      ? undefined
      : this.#getPriceQuery.result?.value?.price.__typename == "Prices"
      ? this.#getPriceQuery.result.value.price
      : null
  );

  private static default(): CartInterior {
    return {
      documents: new Map<string, PartialDocument>(),
      deposits: [],
      donation: 0,
    };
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
      (loadedValue) => ref(loadedValue),
      (v) => v.value
    );

    Cart.#instance = this;
  }

  /**
   * Checks whether a given document is stored inside the cart.
   * @param ids the document to be checked.
   * @returns `true` if the document is in the cart.
   */
  public hasDocument(...ids: string[]): boolean {
    const documents = this.get().value.documents;
    return ids.every((id) => documents.has(id));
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
            doc.type === DocumentType.OralReexam
        )
        .forEach((doc) => {
          if (
            !state.value.deposits.find((deposit) =>
              Object.keys(deposit ?? {}).some((lectureId) =>
                doc.lectures.map((le) => le.id).includes(lectureId)
              )
            )
          ) {
            state.value.deposits.push(
              Object.assign(
                {},
                ...doc.lectures.map((lec) => ({ [lec.id]: lec.displayName }))
              )
            );
          }
        });
      // Add documents
      documents.forEach((document) => {
        state.value.documents.set(document.id, document);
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
      ids.forEach((id) => state.value.documents.delete(id));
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
  public removeDeposit(deposit: LectureId[] | Deposit) {
    const lectureIds = Array.isArray(deposit) ? deposit : Object.keys(deposit);
    this.update((state) => {
      const toRemove = state.value.deposits.find(
        (ids) => JSON.stringify(Object.keys(ids)) === JSON.stringify(lectureIds)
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
    oldDeposit?: LectureId[] | Deposit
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
  groupedDocuments: ComputedRef<DocumentGroup[]> = computed(() => {
    const countOccurrences = (arr: string[]) => {
      const occurrences = new Map<string, number>();

      arr.forEach((elem) =>
        occurrences.set(elem, 1 + (occurrences.get(elem) ?? 0))
      );

      // Sort in descending order
      return new Map([...occurrences.entries()].sort((a, b) => b[1] - a[1]));
    };

    //All deposits, which still have to be sorted to a group
    const leftOverDeposits: Deposit[] = JSON.parse(
      JSON.stringify(this.get().value.deposits)
    );

    //Documents sorted in written or oral
    const cartDocuments = Array.from<PartialDocument>(
      this.get().value.documents.values()
    ).reduce<{
      written: PartialDocument[];
      oral: PartialDocument[];
    }>(
      (value, doc) => {
        if (
          [DocumentType.WrittenExam, DocumentType.WrittenMock].includes(
            doc.type
          )
        ) {
          value.written.push(doc);
          return value;
        }
        value.oral.push(doc);
        return value;
      },
      { written: [], oral: [] }
    );
    const writtenGroup: DocumentGroup | undefined =
      cartDocuments.written.length !== 0
        ? {
            documents: cartDocuments.written.map<PartialDocument>((doc) => doc),
            name: getCombinedNameString(
              cartDocuments.written.flatMap((doc) => doc.lectures)
            ),
            type: DocumentType.WrittenExam,
          }
        : undefined;

    const oralGroups: DocumentGroup[] = [];

    // List of lectureIds sorted by occurrence descending
    const oralLectureCounts = countOccurrences(
      cartDocuments.oral.flatMap((doc) => doc.lectures).map((lec) => lec.id)
    );

    for (const lecture of oralLectureCounts.keys()) {
      // Split the list of oral documents in two parts based on whether they belong to 'lecture' or not
      const [hasLecture, rest] = cartDocuments.oral.reduce<
        [PartialDocument[], PartialDocument[]]
      >(
        (result, document: PartialDocument) => {
          result[
            document.lectures.map((lec) => lec.id).includes(lecture) ? 0 : 1
          ].push(document);
          return result;
        },
        [[], []]
      );

      if (hasLecture.length == 0) continue;

      // Find a deposit, which includes the current dominant lecture. (The dominant lecture can't appear in any other group, because all documents, that feature this lecture are in the 'hasLecture' group
      // If no such deposit exists, take the first deposit, which has all its lectures covered by the given group.
      const deposit =
        leftOverDeposits.find((dep) => Object.keys(dep).includes(lecture)) ??
        leftOverDeposits.find((dep) =>
          Object.keys(dep).every((lecId) =>
            hasLecture
              .flatMap((doc) => doc.lectures)
              .map((lec) => lec.id)
              .includes(lecId)
          )
        );

      // remove the selected deposit from the 'leftOverDeposits'
      if (deposit) {
        leftOverDeposits.splice(leftOverDeposits.indexOf(deposit), 1);
      }
      oralGroups.push({
        name: getCombinedNameString(hasLecture.flatMap((doc) => doc.lectures)),
        deposit,
        type: DocumentType.OralExam,
        documents: hasLecture,
      });

      cartDocuments.oral = rest;
    }
    oralGroups.sort((group1, group2) => {
      return group1.name <= group2.name ? -1 : 1;
    });

    //Add all deposits to the groups, which hasn't been sorted to documents yet
    leftOverDeposits.forEach((dep) =>
      oralGroups.push({
        name: Object.values(dep).join(", "),
        deposit: dep,
        type: DocumentType.OralExam,
        documents: [],
      })
    );

    if (writtenGroup) return [writtenGroup, ...oralGroups];
    return oralGroups;
  });

  #printCartMutation = useMutation(
    graphql(`
      mutation printDocuments(
        $accountingPositionId: AccountingPositionId!
        $deposits: [[LectureId!]!]!
        $documentIds: [DocumentId!]!
        $printerId: PrinterId!
        $tag: String!
        $donation: Money!
        $totalPrice: Money!
      ) {
        printDocuments(
          accountingPositionId: $accountingPositionId
          deposits: $deposits
          donation: $donation
          documentIds: $documentIds
          printerId: $printerId
          tag: $tag
          totalPrice: $totalPrice
        ) {
          __typename
          ... on Error {
            msg
            errorCode
          }
          ... on TransactionList {
            transactions {
              associatedTag
              id
              lectures {
                displayName
              }
              timestamp
              transactionType
              value
            }
          }
        }
      }
    `)
  );

  public async printCart(tag: string): Promise<boolean> {
    const { $toast, $transactions, $useAccounting, $i18n } = useNuxtApp();

    if (!this.prices.value) {
      $toast.error($i18n.t("cart.printingErrorNoPricesToastMessage"));
      return false;
    }

    const result = await this.#printCartMutation.mutate({
      accountingPositionId: $useAccounting.getAccountingPosition(),
      printerId: $useAccounting.getPrinter(),
      deposits: this.get().value.deposits.map((dep) => Object.keys(dep)),
      tag,
      donation: this.get().value.donation,
      documentIds: [...this.get().value.documents.keys()],
      totalPrice: this.prices.value.total,
    });

    const data = toastError(result);
    if (!data) return false;
    if (data.printDocuments.__typename !== "TransactionList") {
      $toast.error(
        `${data.printDocuments.errorCode} - ${data.printDocuments.msg}`
      );
      return false;
    }

    $transactions.addTransactionBatch(data.printDocuments.transactions);
    $toast.success(
      $i18n.t("cart.printedOrderToastMessage", {
        tag,
        price: moneyValueToString(
          data.printDocuments.transactions.reduce<number>((sum, current) => {
            return sum + current.value;
          }, 0)
        ),
      })
    );
    this.clearCart();
    return true;
  }

  #createOrderMutation = useMutation(
    graphql(`
      mutation createOrder($documentIds: [DocumentId!]!, $tag: String) {
        __typename
        createOrder(documentIds: $documentIds, tag: $tag) {
          __typename
          ... on Order {
            tag
            price {
              total
            }
          }
          ... on Error {
            msg
            errorCode
          }
        }
      }
    `)
  );

  public async saveCart(tag: string): Promise<boolean> {
    const { $toast, $i18n } = useNuxtApp();
    const result = await this.#createOrderMutation.mutate({
      documentIds: [...this.get().value.documents.keys()],
      tag,
    });
    const data = toastError(result);
    if (!data) return false;

    if (data.createOrder.__typename !== "Order") {
      $toast.error(`${data.createOrder.errorCode} - ${data.createOrder.msg}`);
      return false;
    }
    $toast.success(
      $i18n.t("cart.createdOrderToastMessage", {
        tag: data.createOrder.tag,
        price: moneyValueToString(data.createOrder.price.total),
      })
    );
    return true;
  }
}

export default defineNuxtPlugin(() => {
  return {
    provide: {
      useCart: Cart.instance(),
    },
  };
});
