import { $t } from "@/i18n";
import {
  DocumentType,
  UploadState,
  type Document,
  type DocumentUpload,
  type GeneralError,
  type Lecture,
  type Scalars,
} from "@/model/generated/graphql";
import type { DeepPick } from "@/utils/DeepPick";
import type { ApolloError } from "@apollo/client";
import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import { useOrders } from "../orders";
import { useToasts } from "../toasts";
import { fetchPrices } from "./getPriceQuery";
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

function def(): CartInterior {
  return JSON.parse(JSON.stringify(CART_DEFAULT));
}

export const useCart = defineStore({
  id: "cart",
  state: () => {
    return {
      cart: useLocalStorage("cart", def()),
    };
  },
  actions: {
    setDonation(donationMoneyValue: number) {
      this.cart.donation = donationMoneyValue;
    },

    /**
     * Clear the entire cart.
     */
    clear() {
      this.cart = def();
    },

    /**
     * Checks whether a given document is stored inside the cart.
     * @param ids the document to be checked.
     * @returns `true` if the document is in the cart.
     */
    hasDocument(...ids: string[]): boolean {
      const documentKeys = Object.keys(this.cart.documents);
      return ids.every((id) => documentKeys.includes(id));
    },

    /**
     * Add one or multiple documents to the cart.
     * @param documents the documents to be added.
     */
    addDocument(...documents: PartialDocument[]) {
      // Add deposits for new oral groups
      documents
        .filter(
          (doc) =>
            doc.type === DocumentType.OralExam ||
            doc.type === DocumentType.OralReexam,
        )
        .forEach((doc) => {
          if (
            !this.cart.deposits.find((deposit) =>
              Object.keys(deposit ?? {}).some((lectureId) =>
                doc.lectures.map((le) => le.id).includes(lectureId),
              ),
            )
          ) {
            this.cart.deposits.push(
              Object.assign(
                {},
                ...doc.lectures.map((lec) => ({ [lec.id]: lec.displayName })),
              ),
            );
          }
        });
      // Add documents
      documents.forEach((document) => {
        this.cart.documents[document.id] = document;
      });
      // this.#refetchPrices();
    },

    /**
     * Removes documents.
     * @param ids the documents to be deleted.
     */
    removeDocument(...ids: string[]) {
      ids.forEach((id) => delete this.cart.documents[id]);
      // this.#refetchPrices();
    },

    /**
     * Adds a deposit to the cart
     * @param deposit the deposit
     */
    addDeposit(deposit: Deposit) {
      if (Object.keys(deposit).length === 0) {
        return;
      }
      this.cart.deposits.push(deposit);
      // this.#refetchPrices();
    },

    /**
     * Removes a deposit from the cart
     * @param deposit the deposit or its lectureIds to be removed
     */
    removeDeposit(deposit: Lecture["id"][] | Deposit) {
      const lectureIds = Array.isArray(deposit)
        ? deposit
        : Object.keys(deposit);
      const toRemove = this.cart.deposits.findIndex(
        (ids) => Object.keys(ids).sort() == Object.keys(lectureIds).sort(),
      );
      if (toRemove) {
        this.cart.deposits.splice(toRemove, 1);
        // this.#refetchPrices();
      }
    },

    /**
     * Replaces a deposit
     * @param newDeposit the deposit to be added
     * @param oldDeposit the deposit or its lectureIds to be removed
     */
    replaceDeposit(
      newDeposit: Deposit,
      oldDeposit?: Lecture["id"][] | Deposit,
    ) {
      if (oldDeposit) {
        this.removeDeposit(oldDeposit);
      }
      this.addDeposit(newDeposit);
    },

    /**
     * Adds a deposit to be returned.
     * Additionally the deposit may be paired with an upload and granted an additional reward.
     * @param deposit The deposit to be paired with an upload
     * @param upload The upload to be paired with a deposit
     */
    addReturnDeposit(
      deposit: ReturnDeposit["deposit"],
      upload?: ReturnDeposit["upload"],
    ) {
      this.cart.returnDeposits.push({ upload, deposit });
    },

    /**
     * Toggles if a reward will be paid out or not iff there is a reward available.
     * @param uploadId The upload paired with the deposit
     * @param depositId The deposit paired with the upload
     */
    togglePayoutReward(
      depositId: ReturnDeposit["deposit"]["id"],
      uploadId: Required<ReturnDeposit>["upload"]["id"],
    ) {
      const index = this.cart.returnDeposits.findIndex(
        (dep) =>
          dep.upload &&
          dep.upload.id == uploadId &&
          dep.deposit.id == depositId,
      );
      if (this.cart.returnDeposits[index].upload!.rewardAvailable) {
        this.cart.returnDeposits[index].upload!.payoutReward =
          !this.cart.returnDeposits[index].upload!.payoutReward;
      }
    },

    /**
     * Removes the specified upload/deposit pair.
     * @param depositId The deposit paired with the upload
     */
    removeReturnDeposit(depositId: ReturnDeposit["deposit"]["id"]) {
      this.cart.returnDeposits = this.cart.returnDeposits.filter(
        (entry) => entry.deposit.id != depositId,
      );
    },

    async printCart(tag: string) {
      const price = await this.prices;
      const $toast = useToasts();
      if (price === undefined) {
        $toast.error($t("cart.printingErrorNoPricesToastMessage"));
        return false;
      }
      return await printCartWithTag(
        tag,
        this.cart.deposits.map((dep) => Object.keys(dep)),
        this.cart.donation,
        Object.keys(this.cart.documents),
        price.total -
          this.cart.returnDeposits.reduce(
            (x, deposit) => x + deposit.deposit.value,
            0,
          ),
        false,
        this.cart.returnDeposits.map((deposit) => ({
          depositId: deposit.deposit.id,
          uploadId: deposit.upload?.id,
        })),
      );
    },

    async payoutReturnDeposits() {
      const price = await this.prices;
      const $toast = useToasts();
      if (price === undefined) {
        $toast.error($t("cart.printingErrorNoPricesToastMessage"));
        return false;
      }
      return await Promise.all(
        this.cart.returnDeposits.flatMap((deposit) => {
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
    },

    async saveCart(tag: string) {
      const $toast = useToasts();
      const $orders = useOrders();
      if (tag === "") {
        $toast.error($t("cart.noEmptyTagToastMessage"));
        return false;
      }
      return $orders.createOrder(Object.keys(this.cart.documents), tag);
    },
  },
  getters: {
    prices: ({ cart: { deposits, documents, donation } }) => {
      const $toast = useToasts();
      const result = fetchPrices({
        numDeposits: deposits.length,
        documentIds: Object.keys(documents),
        donation: donation ?? 0,
      });
      if (result === undefined) {
        return undefined;
      }
      return result
        .then(({ state, result }) => {
          if (state === "Success") {
            return result;
          }
          // never happens as promise is only resolved on state === 'Success'
          throw result;
        })
        .catch(
          ({ result }: { result: string | GeneralError | ApolloError }) => {
            $toast.error(result.toString());
            return undefined;
          },
        );
    },

    /**
     * All documents and deposits inside the cart are grouped.
     */
    groupedDocuments: ({ cart: { documents, deposits } }) => {
      return groupDocuments(
        [...Object.values(documents)],
        JSON.parse(JSON.stringify(deposits)),
      );
    },

    /**
     * All documents and deposits inside the cart grouped by the exam type.
     */
    groupedDocumentsByExamType: ({ cart: { documents, deposits } }) => {
      const groups = groupDocuments(
        [...Object.values(documents)],
        JSON.parse(JSON.stringify(deposits)),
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
    },

    isEmpty: ({ cart: { documents, deposits } }) => {
      return deposits.length === 0 && Object.keys(documents).length === 0;
    },

    hasNoDocuments: ({ cart: { documents } }) => {
      return Object.keys(documents).length === 0;
    },
  },
});
