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
import { useMutation, useQueryV } from "@/utils/Apollo";
import { getCombinedNameString } from "@/utils/DataParsingService";
import type { DeepPick } from "@/utils/DeepPick";
import type { PerDocument } from "@/utils/DocumentType";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import { useLocalStorage } from "@vueuse/core";
import { isEqual } from "lodash-es";
import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth } from "../auth";
import { useOrders } from "../orders";
import { useToasts } from "../toasts";
import { createDeposit } from "./createDeposit";
import { groupDocuments } from "./groupDocuments";
import {
  isPrinting,
  printCartWithTag,
  type PrintDocumentsMutationErrors,
} from "./printCartMutation";
import { recordDonation } from "./recordDonation";
import { payoutReward, returnDeposit } from "./returnDeposit";
import { CART_DEFAULT, verifyAndCompleteCartInterior } from "./validateCart";

export type Deposit = {
  [lecture: Lecture["id"]]: {
    [key: Lecture["id"] | Document["id"]]: typeof key;
  };
};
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
  returnDeposits: ReturnDeposit[];
  donation: Scalars["Money"]["output"];
  excludeDeposits: { [document: Document["id"]]: Lecture["id"][] };
  extraDeposits: Lecture["id"][];
  tag: string;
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
}

export type CheckoutProcess =
  | "Print"
  | "Donation"
  | "DepositReturn"
  | "MixedNoPrint"
  | "PayoutReward"
  | "CreateDeposit";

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
  const cart = useLocalStorage<CartInterior>("cart", def(), {
    mergeDefaults(storageValue, _) {
      return verifyAndCompleteCartInterior(storageValue);
    },
  });
  const history = useLocalStorage<CartInterior>("cartHistory", def(), {
    mergeDefaults(storageValue, _) {
      return verifyAndCompleteCartInterior(storageValue);
    },
  });
  const historyAvailable = computed(
    () => !isEqual(history.value, CART_DEFAULT),
  );
  const preparedDocuments = ref({} as { [key: string]: string });

  /**
   * The deposits available for this cart.
   * An available deposit is a lecture associated atleast to one oral exam or reexam,
   * but a document may be associated with multiple available deposits.
   * This object associated deposits (keys) to their documents (values).
   *
   * It also filters any explictly removed deposits and may add deposists not associated to any document.
   * In the latter case, this corresponds to a deposit linked to itself ({ key: [key] })
   */
  const deposits = computed<Deposit>(() => {
    const deposits = Object.entries(cart.value.documents)
      .filter(([, { type }]) =>
        [DocumentType.OralExam, DocumentType.OralReexam].includes(type),
      )
      .flatMap(([id, value]) =>
        value.lectures
          .filter(
            (lec) => !(cart.value.excludeDeposits[id] ?? []).includes(lec.id),
          )
          .map((lec) => [lec.id, id]),
      )
      .reduce((acc, [lec, doc]) => {
        if (acc[lec] === undefined) {
          acc[lec] = {};
        }
        acc[lec][doc] = doc;
        return acc;
      }, {} as Deposit);

    cart.value.extraDeposits.forEach((lec) => {
      if (deposits[lec] === undefined) {
        deposits[lec] = {};
      }
      deposits[lec][lec] = lec;
    });

    return deposits;
  });
  /**
   * A reverse mapping of {@link deposits }.
   * Note, this is not just a listing of the documents to their ids as some deposits could be removed.
   */
  const depositsByDocument = computed<{
    [document: Document["id"]]: Lecture["id"][];
  }>(() => {
    return Object.entries(deposits.value)
      .flatMap(([lecture, documents]) =>
        Object.keys(documents).map((doc) => [doc, lecture]),
      )
      .reduce(
        (acc, [document, lecture]) => {
          if (acc[document] === undefined) {
            acc[document] = [];
          }
          acc[document].push(lecture);
          return acc;
        },
        {} as { [document: Document["id"]]: Lecture["id"][] },
      );
  });
  /**
   * The actual deposits billed for this cart.
   * These are lists of lectures grouped together as a protocol may be associated to multiple lectures.
   * In this case, if `a` is a document for `LectureA, LectureB` and `b` is a document for `LectureB`,
   * there will be only one deposit for `LectureA, LectureB` as those are grouped to a minimal set spanning all documents.
   */
  const effectiveDeposits = computed<
    { lectures: Lecture["id"][]; documents: Document["id"][] }[]
  >(() => {
    const depositGroups = [] as {
      lectures: Lecture["id"][];
      documents: Document["id"][];
    }[];
    // For a minimal set of deposits, one may handle as follows:
    //    sort entries such that documents with the most number of deposits are handled first.
    //    Group then by checking that the deposits of the group is a subset of any currently constructed effective deposit group.
    //    This ensures that we do not have to check if we can expand a group to fit the deposit in
    // However, it is not desirable to get the absolute minimal number of deposits.
    //    Consider the case where we have many lectureA, many lectureB and [lectureA, lectureB] documents.
    //    This is historically often the case, e.g. a lecture was split into multiple separate lecture.
    //    Using the above approach will lead to one single deposit group.
    //    This is a fine consideration, but we want to ignore those single connecting exams.
    //    Thus we go in ascending deposit-option order and insert in all groups already having one such possible deposit.
    //    If we encounter none such group, we create a new with these lectures for the deposit.
    const sortedByPriority = Object.entries(depositsByDocument.value).sort(
      ([, a], [, b]) => Object.keys(a).length - Object.keys(b).length,
    );
    sortedByPriority.forEach(([document, deposits]) => {
      const matches = depositGroups
        .map((group, index) => ({ group, index }))
        .filter(
          ({ group: { lectures } }) =>
            deposits.find((deposit) => lectures.includes(deposit)) !==
            undefined,
        )
        .map(({ index }) => index);
      if (matches.length > 0) {
        matches.forEach((index) =>
          depositGroups[index].documents.push(document),
        );
      } else {
        depositGroups.push({ lectures: deposits, documents: [document] });
      }
    });
    return depositGroups;
  });

  const prices = ref<
    Omit<Prices, "_typename"> & {
      payoutDeposit: number;
      payoutReward: number;
      totalWithoutDonation: number;
    }
  >();
  const priceQueryInitialized = ref(false);
  const refetchPrices = ref(() => {});

  const onPriceFetched = ref<(price: (typeof prices)["value"]) => void>();
  watch(
    $auth,
    () => {
      if (priceQueryInitialized.value) {
        return;
      }
      if ($auth[Permission.QueryPrice]) {
        const query = useQueryV(getPriceQuery, {
          numDeposits: Object.entries(effectiveDeposits.value).length,
          documentIds: Object.keys(cart.value.documents),
          donation: cart.value.donation ?? 0,
        });
        refetchPrices.value = () => {
          query.refetch({
            numDeposits: Object.entries(effectiveDeposits.value).length,
            documentIds: Object.keys(cart.value.documents),
            donation: cart.value.donation ?? 0,
          });
        };
        watch(cart, () => refetchPrices.value(), { deep: true });

        useQueryResult(
          query,
          (result) => {
            const resultData = result.price;
            if (resultData.__typename === "Prices") {
              const payoutDeposit =
                cart.value.returnDeposits.length *
                result.config.price.perOralExamDeposit;
              const payouts = cart.value.returnDeposits.filter(
                ({ upload }) =>
                  upload !== undefined &&
                  upload.rewardAvailable &&
                  upload.payoutReward,
              );
              const payoutReward =
                payouts.length * result.config.price.perOralExamDeposit;
              prices.value = {
                ...resultData,
                payoutDeposit,
                payoutReward,
                total: resultData.total - payoutDeposit - payoutReward,
                totalWithoutDonation:
                  resultData.total -
                  payoutDeposit -
                  payoutReward -
                  resultData.donation,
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
                useToasts().error(
                  `${resultData.errorCode} - ${resultData.msg}`,
                );
              }
            }
          },
          false,
        );
        priceQueryInitialized.value = true;
      }
    },
    { immediate: true },
  );

  const state = { cart, prices, history };

  function setDonation(donationMoneyValue: number) {
    cart.value.donation = donationMoneyValue;
  }

  /**
   * Clear the entire cart.
   */
  function clear() {
    // Use Object::assign to keep any refs alive.
    Object.assign(history.value, cart.value);
    Object.assign(cart.value, def());
  }

  /**
   * Checks whether a given document is stored inside the cart.
   * @param ids the document to be checked.
   * @returns `true` if the document is in the cart.
   */
  function hasDocument(...ids: string[]): boolean {
    return ids.every((id) => id in cart.value.documents);
  }

  /**
   * Add one or multiple documents to the cart.
   * @param documents the documents to be added.
   */
  function addDocument(...documents: PartialDocument[]) {
    // Add documents
    documents.forEach((document) => {
      cart.value.documents[document.id] = document;
    });
  }

  /**
   * Removes documents.
   * @param ids the documents to be deleted.
   */
  function removeDocument(...ids: string[]) {
    ids.forEach((id) => {
      delete cart.value.documents[id];
      delete preparedDocuments.value[id];
    });
  }

  /**
   * Adds a deposit to the cart
   * @param deposit the deposit
   */
  function addDeposit(lecture: Lecture["id"], doc?: Document["id"]) {
    if (doc === undefined) {
      if (cart.value.extraDeposits.includes(lecture)) {
        return;
      }
      cart.value.extraDeposits.push(lecture);
    } else if (cart.value.excludeDeposits[doc] !== undefined) {
      cart.value.excludeDeposits[doc] = cart.value.excludeDeposits[doc].filter(
        (id) => id !== lecture,
      );
    }
  }

  /**
   * Removes a deposit from the cart
   * @param deposit the deposit or its lectureIds to be removed
   */
  function removeDeposit(lecture: Lecture["id"], doc?: Document["id"]) {
    if (doc === undefined) {
      cart.value.extraDeposits = cart.value.extraDeposits.filter(
        (id) => id !== lecture,
      );
    } else {
      if (cart.value.excludeDeposits[doc] === undefined) {
        cart.value.excludeDeposits[doc] = [];
      }
      if (!cart.value.excludeDeposits[doc].includes(lecture)) {
        cart.value.excludeDeposits[doc].push(lecture);
      }
    }
  }

  /**
   * Replace deposits
   * @param deposit the deposit or its lectureIds to be removed
   */
  function replaceDeposit<D extends DeepPick<Document, "id" | "lectures.id">>(
    deposits: Lecture["id"][],
    docs?: D[],
  ) {
    if (docs === undefined) {
      cart.value.extraDeposits = [];
      deposits.forEach((dep) => addDeposit(dep));
    } else {
      docs.forEach(({ id }) => {
        cart.value.excludeDeposits[id] = cart.value.excludeDeposits[id]?.filter(
          (lec) => !deposits.includes(lec),
        );
        if (cart.value.excludeDeposits[id]?.length === 0) {
          delete cart.value.excludeDeposits[id];
        }
      });
      // TODO: Think of a more efficient algorithm to handle the deposits.
      // This has a worst-case quadratic runtime (even cubic due to the implicit filter in `addDeposit`)
      // which is ok as we expect really small groups at once.
      const matchings = docs.flatMap(({ id, lectures }) =>
        lectures.map(({ id: lec }) => [lec, id]),
      );
      const addDeposits = matchings.filter(([lec]) => deposits.includes(lec));
      const excludeDeposits = matchings.filter(
        ([lec]) => !deposits.includes(lec),
      );
      excludeDeposits.forEach(([lec, doc]) => removeDeposit(lec, doc));
      addDeposits.forEach(([lec, doc]) => addDeposit(lec, doc));
    }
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

  const nonPrintActions = {
    recordDonation(): Promise<boolean | void>[] {
      if (cart.value.donation > 0) {
        return [recordDonation(cart.value.donation)];
      } else {
        return [];
      }
    },
    returnDeposit(): Promise<boolean | void>[] {
      return cart.value.returnDeposits.map((dep) =>
        returnDeposit(dep.deposit.id, dep.upload?.id ?? null, !dep.upload),
      );
    },
    payoutReward(): Promise<boolean | void>[] {
      return rewards.value.map((id) => payoutReward(id));
    },
    createDeposit(tag: string): Promise<boolean | void>[] {
      return cart.value.extraDeposits.map((dep) => createDeposit(tag, [dep]));
    },
  };

  /**
   * Print the selected documents.
   * This will submit the calculated price and create corresponding transactions.
   * If any user errors are found prior to trying to finish the print mutation, toasts are shown to inform the user.
   *
   * To simplify the usage of the cart with mixed interiors, it also handles all other cases even if no document gets printed.
   *
   * @param tag The identifier for the customer
   * @param errorListener Optional listener on an error response in the final print mutation. If provided, no toast is shown.
   * @returns boolean indicating if everything worked.
   */
  async function printCart(
    tag: string,
    errorListener?: (error: PrintDocumentsMutationErrors) => void,
    job?: boolean,
  ) {
    return new Promise<void>((resolve, reject) => {
      if (checkoutProcess.value !== "Print") {
        // There is no print action, but gracefully handle the cart
        const $toast = useToasts();
        if (
          cart.value.donation > 0 &&
          !$auth.hasPermission(Permission.RecordTransactions)
        ) {
          error(
            TAG,
            `Could not print cart due to missing permission for recording donations`,
          );
          $toast.error(
            $t("_permissionMissing", {
              permission: Permission.RecordTransactions,
            }),
          );
          return reject();
        }
        if (
          rewards.value.length > 0 &&
          !$auth.hasPermission(Permission.PayoutRewards)
        ) {
          error(
            TAG,
            `Could not print cart due to missing permission to payout rewards`,
          );
          $toast.error(
            $t("_permissionMissing", { permission: Permission.PayoutRewards }),
          );
          return reject();
        }
        if (
          cart.value.returnDeposits.length > 0 &&
          !$auth.hasPermission(Permission.ReturnDeposits)
        ) {
          error(
            TAG,
            `Could not print cart due to missing permission to return deposits`,
          );
          $toast.error(
            $t("_permissionMissing", { permission: Permission.ReturnDeposits }),
          );
          return reject();
        }
        if (
          cart.value.extraDeposits.length > 0 &&
          !$auth.hasPermission(Permission.CreateDeposits)
        ) {
          error(
            TAG,
            `Could not print cart due to missing permission to create deposits`,
          );
          $toast.error(
            $t("_permissionMissing", { permission: Permission.CreateDeposits }),
          );
          return reject();
        }
        const promises = [
          nonPrintActions.recordDonation(),
          nonPrintActions.returnDeposit(),
          nonPrintActions.payoutReward(),
          nonPrintActions.createDeposit(tag),
        ].flat();
        Promise.all(promises)
          .then(() => resolve())
          .catch(() => reject());
        return;
      }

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

        const documents = Object.keys(cart.value.documents);
        const depositList = Object.values(effectiveDeposits.value).map(
          ({ lectures }) => lectures,
        );
        const result = await printCartWithTag(
          tag,
          depositList,
          cart.value.donation,
          documents,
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
          errorListener,
          job,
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
      $toast.userError($t("cart.noEmptyTagToastMessage"));
      return false;
    }
    return $orders.createOrder(Object.keys(cart.value.documents), tag);
  }

  function replaceByHistory() {
    const temp = {};
    Object.assign(temp, cart.value);
    Object.assign(cart.value, history.value);
    Object.assign(history.value, temp);
    prepareDocument(...Object.keys(cart.value.documents));
  }
  const prepareDocumentMutation = useMutation(
    graphql(`
      mutation PrepareDocumentsForPrinting($documentIds: [DocumentId!]!) {
        prepareDocumentsForPrinting(documentIds: $documentIds) {
          ... on InvalidIdError {
            errorCode
            msg
            dataKind
            invalidId
          }
          ... on GeneralError {
            errorCode
            msg
          }
          ... on DocumentIdList {
            documentIds
          }
        }
      }
    `),
  );
  prepareDocumentMutation.mutate({ documentIds: [] });
  useMutationResult(prepareDocumentMutation, (result) => {
    const data = result.prepareDocumentsForPrinting;

    if (data.__typename === "DocumentIdList") {
      data.documentIds.forEach((id) => (preparedDocuments.value[id] = id));
    } else if (data.__typename === "InvalidIdError") {
      const document = useCart().cart.documents[data.invalidId];
      const name =
        document !== undefined
          ? `${getCombinedNameString(document.lectures)} - ${document.semester}`
          : `[id = ${data.invalidId}]`;
      useToasts().error($t("cart.invalidIdError", { name }));
    } else if (data.__typename === "GeneralError") {
      useToasts().error(`${data.errorCode} - ${data.msg}`);
    }
  });
  const prepareDocument = (...ids: Document["id"][]) => {
    if ($auth[Permission.PrintDocuments]) {
      prepareDocumentMutation.mutate({ documentIds: ids });
    }
  };

  const actions = {
    setDonation,
    clear,
    payoutReturnDeposits,
    saveCart,
    addDeposit,
    removeDeposit,
    replaceDeposit,
    addDocument,
    removeDocument,
    printCart,
    removeReturnDeposit,
    togglePayoutReward,
    addReturnDeposit,
    hasDocument,
    replaceByHistory,
    prepareDocument,
  };

  /**
   * All documents and deposits inside the cart are grouped.
   */
  const groupedDocuments = computed(() =>
    groupDocuments(
      [...Object.values(cart.value.documents)],
      JSON.parse(JSON.stringify(deposits.value)),
    ),
  );

  /**
   * All documents and deposits inside the cart grouped by the exam type.
   */
  const groupedDocumentsByExamType = computed(() => {
    const groups = groupDocuments(
      [...Object.values(cart.value.documents)],
      JSON.parse(JSON.stringify(deposits.value)),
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

  const groupedDocumentsByExamTypePrepared = computed<PerDocument<boolean[]>>(
    () => {
      const entries = Object.entries(groupedDocumentsByExamType.value).map(
        ([type, groups]) => {
          const prepared = groups.map((group) => {
            return group.documents.reduce(
              (acc, doc) => acc && doc.id in preparedDocuments.value,
              true,
            );
          });
          return [type, prepared];
        },
      );
      return Object.fromEntries(entries);
    },
  );

  const isEmpty = computed(
    () =>
      Object.keys(deposits.value).length === 0 &&
      Object.keys(cart.value.documents).length === 0,
  );

  const hasNoDocuments = computed(
    () => Object.keys(cart.value.documents).length === 0,
  );

  const rewards = computed(
    () =>
      cart.value.returnDeposits
        .filter((deposit) => deposit?.upload?.rewardAvailable ?? false)
        .map((deposit) => deposit.upload?.id) as DocumentUpload["id"][],
  );

  const checkoutProcess = computed<CheckoutProcess>(() => {
    if (
      effectiveDeposits.value.length === 0 &&
      hasNoDocuments.value &&
      cart.value.donation !== 0 &&
      cart.value.returnDeposits.length === 0 &&
      rewards.value.length !== 0
    )
      return "PayoutReward";
    else if (
      effectiveDeposits.value.length === 0 &&
      hasNoDocuments.value &&
      cart.value.donation !== 0 &&
      cart.value.extraDeposits.length === 0 &&
      cart.value.returnDeposits.length === 0
    ) {
      return "Donation";
    } else if (
      hasNoDocuments.value &&
      effectiveDeposits.value.length === 0 &&
      cart.value.donation === 0 &&
      cart.value.extraDeposits.length === 0 &&
      cart.value.returnDeposits.length !== 0
    ) {
      return "DepositReturn";
    } else if (
      hasNoDocuments.value &&
      effectiveDeposits.value.length !== 0 &&
      cart.value.donation === 0 &&
      cart.value.returnDeposits.length === 0 &&
      cart.value.extraDeposits.length !== 0
    ) {
      return "CreateDeposit";
    } else if (
      hasNoDocuments.value &&
      cart.value.donation !== 0 &&
      cart.value.returnDeposits.length !== 0
    ) {
      return "MixedNoPrint";
    } else {
      return "Print";
    }
  });

  const checkoutProcessAllowed = computed(() => {
    if (checkoutProcess.value === "DepositReturn") {
      return $auth[Permission.ReturnDeposits];
    } else if (checkoutProcess.value === "Donation") {
      return $auth[Permission.RecordTransactions];
    } else if (checkoutProcess.value === "MixedNoPrint") {
      const perms = [
        Permission.ReturnDeposits,
        Permission.RecordTransactions,
      ].filter((perm) => !$auth[perm]);
      if (perms.length === 0) {
        return true;
      } else if (perms.length === 1) {
        return perms[0];
      } else {
        return perms;
      }
    } else if (checkoutProcess.value === "PayoutReward") {
      return $auth[Permission.PayoutRewards];
    } else if (checkoutProcess.value === "CreateDeposit") {
      return $auth[Permission.CreateDeposits];
    } else if (hasNoDocuments.value) {
      // cart is empty
      return false;
    } else {
      return $auth[Permission.PrintDocuments];
    }
  });

  const isSaving = computed(() => useOrders().isCreatingOrder);

  const numPages = computed(() =>
    Object.values(cart.value.documents).reduce(
      (acc, { numPages }) => acc + (numPages ?? 0),
      0,
    ),
  );

  const getters = {
    deposits,
    depositsByDocument,
    effectiveDeposits,
    groupedDocuments,
    groupedDocumentsByExamType,
    isEmpty,
    hasNoDocuments,
    checkoutProcess,
    rewards,
    checkoutProcessAllowed,
    isPrinting: isPrinting,
    isSaving,
    numPages,
    historyAvailable,
    preparedDocuments,
    isPreparingDocuments: prepareDocumentMutation.loading,
    groupedDocumentsByExamTypePrepared,
  };

  prepareDocument(...Object.keys(cart.value.documents));

  return {
    ...state,
    ...actions,
    ...getters,
  };
});
