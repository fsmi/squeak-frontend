import { graphql } from "@/model/generated";
import {
  DocumentType,
  Permission,
  UploadState,
  type Document,
  type DocumentUpload,
  type Lecture,
  type Prices,
  type Scalars,
} from "@/model/generated/graphql";
import { useQueryV } from "@/utils/Apollo";
import { getCombinedNameString } from "@/utils/DataParsingService";
import type { DeepPick } from "@/utils/DeepPick";
import { useQueryResult } from "@/utils/ResultWrapper";
import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import { computed, ref, watch, watchEffect } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth } from "../auth";
import { useOrders } from "../orders";
import { useToasts } from "../toasts";
import { groupDocuments } from "./groupDocuments";
import { printCartWithTag } from "./printCartMutation";
import { payoutReward, returnDeposit } from "./returnDeposit";
import { CART_DEFAULT } from "./validateCart";

type LectureId = Scalars["LectureId"]["output"];
// One Deposit maps LectureIds to LectureNames.
export type Deposit = { [key: LectureId]: Lecture["displayName"] };
export type Documents = {
  [key: Scalars["DocumentId"]["output"]]: PartialDocument;
};
export type ReturnDeposit = {
  upload?: {
    id: DocumentUpload["id"];
    tag: DocumentUpload["tag"];
    lectureIds: Scalars["LectureId"]["output"][];
    rewardAvailable: DocumentUpload["rewardAvailable"];
    payoutReward: boolean;
    state: DocumentUpload["state"];
  };
  deposit: {
    id: Scalars["DepositId"]["input"];
    tag: string;
    value: number;
  };
};
export interface CartInterior {
  documents: Documents;
  deposits: Deposit[];
  returnDeposits: ReturnDeposit[];
  donation: Scalars["Money"]["output"];
}
export type PartialDocument = DeepPick<
  Document,
  | "id"
  | "type"
  | "numPages"
  | "examiners.displayName"
  | "lectures.displayName"
  | "lectures.id"
  | "semester"
>;

export interface DocumentGroup {
  name: string;
  type: DocumentType;
  documents: PartialDocument[];
  deposit?: Deposit;
}

const getPriceQuery = graphql(`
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
      ... on InvalidIdError {
        invalidId
      }
      ... on Error {
        msg
        errorCode
      }
    }
  }
`);

function def(): CartInterior {
  return JSON.parse(JSON.stringify(CART_DEFAULT));
}

const TAG = "PriceQuery";
const $auth = useAuth();

export const useCart = defineStore("cart", () => {
  const { t: $t } = useI18n();
  const cart = useLocalStorage("cart", def());
  const prices = ref<Omit<Prices, "_typename">>();
  const refetchPrices = ref(() => {});

  const onPriceFetched = ref<(price: (typeof prices)["value"]) => void>();
  if ($auth[Permission.QueryPrice]) {
    const query = useQueryV(getPriceQuery, {
      numDeposits: cart.value.deposits.length,
      documentIds: Object.keys(cart.value.documents),
      donation: cart.value.donation ?? 0,
    });
    refetchPrices.value = () => {
      query.refetch({
        numDeposits: cart.value.deposits.length,
        documentIds: Object.keys(cart.value.documents),
        donation: cart.value.donation ?? 0,
      });
    };
    watch(cart, () => refetchPrices.value(), { deep: true})

    useQueryResult(
      query,
      (result) => {
        const resultData = result.price;
        if (resultData.__typename === "Prices") {
          prices.value = {
            ...resultData,
          };
          if (onPriceFetched.value) {
            onPriceFetched.value(prices.value);
            onPriceFetched.value = undefined;
          }
          debug(TAG, `Successfully fetched prices`, { resultData });
        } else {
          error(TAG, `Could not fetch prices`, {
            ...resultData,
          });
          if (onPriceFetched.value) {
            onPriceFetched.value(undefined);
            onPriceFetched.value = undefined;
          }
          if (resultData.__typename === "InvalidIdError") {
            const document = cart.value.documents[resultData.invalidId];
            const name =
              document !== undefined
                ? `${getCombinedNameString(document.lectures)} - ${document.semester}`
                : `[id = ${resultData.invalidId}]`;
            useToasts().error($t("cart.invalidIdError", { name }));
          } else {
            useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
          }
        }
      },
      false,
    );
  }

  const state = { cart, prices };

  function setDonation(donationMoneyValue: number) {
    cart.value.donation = donationMoneyValue;
  }

  /**
   * Clear the entire cart.
   */
  function clear() {
    cart.value = def();
  }

  /**
   * Checks whether a given document is stored inside the cart.
   * @param ids the document to be checked.
   * @returns `true` if the document is in the cart.
   */
  function hasDocument(...ids: string[]): boolean {
    const documentKeys = Object.keys(cart.value.documents);
    return ids.every((id) => documentKeys.includes(id));
  }

  /**
   * Add one or multiple documents to the cart.
   * @param documents the documents to be added.
   */
  function addDocument(...documents: PartialDocument[]) {
    // Add deposits for new oral groups
    documents
      .filter(
        (doc) =>
          doc.type === DocumentType.OralExam ||
          doc.type === DocumentType.OralReexam,
      )
      .forEach((doc) => {
        if (
          !cart.value.deposits.find((deposit) =>
            Object.keys(deposit ?? {}).some((lectureId) =>
              doc.lectures.map((le) => le.id).includes(lectureId),
            ),
          )
        ) {
          cart.value.deposits.push(
            Object.assign(
              {},
              ...doc.lectures.map((lec) => ({ [lec.id]: lec.displayName })),
            ),
          );
        }
      });
    // Add documents
    documents.forEach((document) => {
      cart.value.documents[document.id] = document;
    });
    // this.#refetchPrices();
  }

  /**
   * Removes documents.
   * @param ids the documents to be deleted.
   */
  function removeDocument(...ids: string[]) {
    ids.forEach((id) => delete cart.value.documents[id]);
    // this.#refetchPrices();
  }

  /**
   * Adds a deposit to the cart
   * @param deposit the deposit
   */
  function addDeposit(deposit: Deposit) {
    if (Object.keys(deposit).length === 0) {
      return;
    }
    cart.value.deposits.push(deposit);
    // this.#refetchPrices();
  }

  /**
   * Removes a deposit from the cart
   * @param deposit the deposit or its lectureIds to be removed
   */
  function removeDeposit(deposit: Lecture["id"][] | Deposit) {
    const lectureIds = Array.isArray(deposit) ? deposit : Object.keys(deposit);
    const toRemove = cart.value.deposits.findIndex(
      (ids) => Object.keys(ids).sort() == Object.keys(lectureIds).sort(),
    );
    if (toRemove) {
      cart.value.deposits.splice(toRemove, 1);
      // this.#refetchPrices();
    }
  }

  /**
   * Replaces a deposit
   * @param newDeposit the deposit to be added
   * @param oldDeposit the deposit or its lectureIds to be removed
   */
  function replaceDeposit(
    newDeposit: Deposit,
    oldDeposit?: Lecture["id"][] | Deposit,
  ) {
    if (oldDeposit) {
      removeDeposit(oldDeposit);
    }
    addDeposit(newDeposit);
  }

  /**
   * Adds a deposit to be returned.
   * Additionally the deposit may be paired with an upload and granted an additional reward.
   * @param deposit The deposit to be paired with an upload
   * @param upload The upload to be paired with a deposit
   */
  function addReturnDeposit(
    deposit: ReturnDeposit["deposit"],
    upload?: ReturnDeposit["upload"],
  ) {
    cart.value.returnDeposits.push({ upload, deposit });
  }

  /**
   * Toggles if a reward will be paid out or not iff there is a reward available.
   * @param uploadId The upload paired with the deposit
   * @param depositId The deposit paired with the upload
   */
  function togglePayoutReward(
    depositId: ReturnDeposit["deposit"]["id"],
    uploadId: Required<ReturnDeposit>["upload"]["id"],
  ) {
    const index = cart.value.returnDeposits.findIndex(
      (dep) =>
        dep.upload && dep.upload.id == uploadId && dep.deposit.id == depositId,
    );
    if (cart.value.returnDeposits[index].upload!.rewardAvailable) {
      cart.value.returnDeposits[index].upload!.payoutReward =
        !cart.value.returnDeposits[index].upload!.payoutReward;
    }
  }

  /**
   * Removes the specified upload/deposit pair.
   * @param depositId The deposit paired with the upload
   */
  function removeReturnDeposit(depositId: ReturnDeposit["deposit"]["id"]) {
    cart.value.returnDeposits = cart.value.returnDeposits.filter(
      (entry) => entry.deposit.id != depositId,
    );
  }

  async function printCart(tag: string) {
    return new Promise<void>((resolve, reject) => {
      /**
       * IMPORTANT:
       * We have to supply the correct (and thus current) price to the print mutation.
       * As the price is fetched independently, we achieve this by adding a callback into a ref,
       * which will be evaluated after the price was fetched.
       *
       * This ensures the correct price being present.
       * After setting the callback, we refetch the price to ensure the callback is called.
       * Afterwards, the callback will automatically be cleared.
       *
       * To enable users of printCart to await the result and thus know wether it was successfull,
       * we return a promise which will eventually be rejected or resolved.
       */
      onPriceFetched.value = async (price) => {
        const $toast = useToasts();
        if (price === undefined) {
          $toast.error($t("cart.printingErrorNoPricesToastMessage"));
          return reject();
        }

        const result = await printCartWithTag(
          tag,
          cart.value.deposits.map((dep) => Object.keys(dep)),
          cart.value.donation,
          Object.keys(cart.value.documents),
          price.total -
            cart.value.returnDeposits.reduce(
              (x, deposit) => x + deposit.deposit.value,
              0,
            ),
          false,
          cart.value.returnDeposits.map((deposit) => ({
            depositId: deposit.deposit.id,
            uploadId: deposit.upload?.id,
          })),
        );
        if (result) {
          resolve();
        } else {
          reject();
        }
      };
      refetchPrices.value();
    });
  }

  async function payoutReturnDeposits() {
    return new Promise<void>((resolve, reject) => {
      /**
       * IMPORTANT:
       * We have to supply the correct (and thus current) price to the print mutation.
       * As the price is fetched independently, we achieve this by adding a callback into a ref,
       * which will be evaluated after the price was fetched.
       *
       * This ensures the correct price being present.
       * After setting the callback, we refetch the price to ensure the callback is called.
       * Afterwards, the callback will automatically be cleared.
       *
       * To enable users of printCart to await the result and thus know wether it was successfull,
       * we return a promise which will eventually be rejected or resolved.
       */
      onPriceFetched.value = async (price) => {
        const $toast = useToasts();
        if (price === undefined) {
          $toast.error($t("cart.printingErrorNoPricesToastMessage"));
          return false;
        }
        const result = Promise.all(
          cart.value.returnDeposits.flatMap((deposit) => {
            const promises = [];
            promises.push(
              returnDeposit(
                deposit.deposit.id,
                deposit.upload?.id ?? null,
                deposit.upload === undefined ||
                  deposit.upload.state === UploadState.Rejected,
              ),
            );
            if (deposit.upload) {
              promises.push(payoutReward(deposit.upload.id));
            }
          }),
        );
        await result.then(() => resolve()).catch(() => reject());
      };
      refetchPrices.value();
    });
  }

  async function saveCart(tag: string) {
    const $toast = useToasts();
    const $orders = useOrders();
    if (tag === "") {
      $toast.error($t("cart.noEmptyTagToastMessage"));
      return false;
    }
    return $orders.createOrder(Object.keys(cart.value.documents), tag);
  }

  const actions = {
    setDonation,
    clear,
    payoutReturnDeposits,
    saveCart,
    addDeposit,
    removeDeposit,
    addDocument,
    removeDocument,
    printCart,
    removeReturnDeposit,
    togglePayoutReward,
    addReturnDeposit,
    replaceDeposit,
    hasDocument,
  };

  /**
   * All documents and deposits inside the cart are grouped.
   */
  const groupedDocuments = computed(() =>
    groupDocuments(
      [...Object.values(cart.value.documents)],
      JSON.parse(JSON.stringify(cart.value.deposits)),
    ),
  );

  /**
   * All documents and deposits inside the cart grouped by the exam type.
   */
  const groupedDocumentsByExamType = computed(() => {
    const groups = groupDocuments(
      [...Object.values(cart.value.documents)],
      JSON.parse(JSON.stringify(cart.value.deposits)),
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

  const isEmpty = computed(
    () =>
      cart.value.deposits.length === 0 &&
      Object.keys(cart.value.documents).length === 0,
  );

  const hasNoDocuments = computed(
    () => Object.keys(cart.value.documents).length === 0,
  );

  const getters = {
    groupedDocuments,
    groupedDocumentsByExamType,
    isEmpty,
    hasNoDocuments,
  };

  return {
    ...state,
    ...actions,
    ...getters,
  };
});
