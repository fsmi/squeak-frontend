import { Ref } from "nuxt/dist/app/compat/capi";
import { ComputedRef, computed } from "vue";
import { StoredObservable } from "~/composables/Observer";
import { graphql } from "~/model/generated";
import {
  Document,
  DocumentType,
  Prices,
  Scalars,
} from "~/model/generated/graphql";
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

export type PartialDeposit = Pick<Deposit, "id" | "tag" | "value">;
type LectureId = Scalars["LectureId"];
type Deposit = { [key: LectureId]: string };

interface CartInterior {
  documents: Map<string, PartialDocument>;
  deposits: Deposit[];
}
interface DocumentGroup {
  name: string;
  type: DocumentType;
  documents: PartialDocument[];
  deposit?: Deposit;
}

const variables: {
  numDeposits: number;
  documentIds: string[];
  donation: number;
} = {
  numDeposits: 0,
  documentIds: [],
  donation: 0,
};

class Cart extends StoredObservable<Ref<CartInterior>> {
  static #instance: Cart;

  #query = useQuery(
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
    variables
  );
  #refetchPrices = () =>
    this.#query.refetch({
      numDeposits: this.get().value.deposits.length,
      documentIds: [...this.get().value.documents.keys()],
      donation: this.donation.value,
    });

  private static default(): CartInterior {
    return {
      documents: new Map<string, PartialDocument>(),
      deposits: [],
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
   * @param id the document to be checked.
   * @returns `true` if the document is in the cart.
   */
  public hasDocument(...ids: string[]): boolean {
    const documents = this.get().value.documents;
    return ids.every((id) => documents.has(id));
  }

  /**
   * Add one or multiple documents to the cart.
   * @param entries the documents to be added.
   */
  public addDocument(...documents: PartialDocument[]) {
    this.update((state) => {
      documents
        .filter(
          (doc) =>
            doc.type === DocumentType.OralExam ||
            doc.type === DocumentType.OralReexam
        )
        .forEach((doc) => {
          if (
            this.groupedDocuments.value.filter((group) =>
              Object.keys(group.deposit ?? {}).some((lectureId) =>
                doc.lectures.map((le) => le.id).includes(lectureId)
              )
            ).length === 0
          ) {
            state.value.deposits.push(
              Object.assign(
                {},
                ...doc.lectures.map((lec) => ({ [lec.id]: lec.displayName }))
              )
            );
          }
        });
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

  public addDeposit(deposit: Deposit) {
    if (Object.keys(deposit).length === 0) return;
    this.update((state) => {
      state.value.deposits.push(deposit);
      this.#refetchPrices();
      return state;
    });
  }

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

  public updateDeposit(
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

  public setDonation(value: string) {
    const valueAsNumber = Number(value);
    this.donation.value =
      Math.floor((valueAsNumber > 0 ? valueAsNumber : 0) * 100) * 1000;
    this.#refetchPrices();
  }

  groupedDocuments: ComputedRef<DocumentGroup[]> = computed(() => {
    const countOccurrences = (arr: string[]) => {
      const occurrences = new Map<string, number>();

      arr.forEach((elem) =>
        occurrences.set(elem, 1 + (occurrences.get(elem) ?? 0))
      );

      // Sort in descending order
      return new Map([...occurrences.entries()].sort((a, b) => b[1] - a[1]));
    };
    const leftOverDeposits: Deposit[] = JSON.parse(
      JSON.stringify(this.get().value.deposits)
    );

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

    const oralDocumentCounts = countOccurrences(
      cartDocuments.oral.flatMap((doc) => doc.lectures).map((lec) => lec.id)
    );

    for (const lecture of oralDocumentCounts.keys()) {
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

  donation = useState<number>(() => 0);

  prices = computed<Omit<Prices, "__typename">>(() =>
    this.#query.result.value?.price.__typename == "Prices"
      ? this.#query.result.value?.price
      : { deposits: 0, exams: 0, donation: 0, total: 0 }
  );
}
export default defineNuxtPlugin(() => {
  return {
    provide: {
      useCart: Cart.instance(),
    },
  };
});
