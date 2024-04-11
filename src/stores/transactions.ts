import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import type { AccountingPosition, Lecture, Maybe, Transaction, TransactionFilter } from "@/model/generated/graphql";
import { useMutation, useQueryV } from "@/utils/Apollo";
import { useCatchError } from "@/utils/ResultWrapper";
import { TransactionTypeToLocalizationId } from "@/utils/TransactionType";
import { defineStore } from "pinia";
import { useToasts } from "./toasts";
import { ref } from "vue";

export type StoredTransaction = Omit<Transaction, "lectures" | "accountingPosition"> & {
  undone: boolean;
  lectures?: Maybe<Pick<Lecture, "displayName">[]>;
  accountingPosition: Pick<AccountingPosition, "id" | "name">;
};

const queryTransactions =
  graphql(`
    query transactionsFiltered($filters:[TransactionFilter!]!, $cursor: Cursor, $count: Int!) {
      transactions(filters: $filters, cursor:$cursor, count: $count) {
        results {
          id
          serialId
          value
          netValue
          taxes
          associatedTag
          transactionType
          timestamp
          username
          lectures {
            displayName
          }
          accountingPosition {
            id
            name
          }
        }
        cursor
        totalAvailable
      }
    }
  `);

const transactionMutation = useMutation(
  graphql(`
    mutation undoTransaction($transactionId: TransactionId!) {
      undoTransaction(transactionId: $transactionId) {
        __typename
        ... on Transaction {
          id
          transactionType
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);

export const initialFilter = ref<TransactionFilter[]>([]);
export const initialAmount = ref(10);

export const useTransactions = defineStore({
  id: "transactions",
  state: () => {
    const data = ref<StoredTransaction[]>([]);
    const cursor = ref<unknown>(null);
    const query = useQueryV(queryTransactions, {
      filters: initialFilter.value,
      count: initialAmount.value
    });
    query.onResult((result) => {
      if (result.data && result.data.transactions.__typename) {
        data.value = [...result.data.transactions.results]
          // TODO: remove this if the API adds undone field.
          .map((data) => ({ undone: false, ...data}));
        cursor.value = result.data.transactions
      }
    })
    query.start();
    return {
      query,
      data,
      cursor
    }
  },
  actions: {
    add(...transaction: Omit<StoredTransaction, "undone">[]) {
      this.data.push(
        ...transaction.map((trans) => ({
          ...trans,
          undone: false,
          lectures: trans.lectures?.map((lecture) => {
            return { displayName: lecture.displayName };
          }),
        })),
      );
    },
    clear() {
      this.data = [];
    },
    undo(transactionId: string) {
      transactionMutation.mutate({ transactionId }).then((result) =>
        useCatchError(result, (data) => {
          const resultData = data.undoTransaction;
          const $toast = useToasts();

          if (resultData.__typename === "Transaction") {
            const transaction = this.data.find(
              (trans) => trans.id === transactionId,
            );
            if (transaction !== undefined) {
              transaction.undone = true;
            }
            $toast.success(
              $t("transactions.transactionUndoneToastMessage", {
                transactionType: $t(
                  TransactionTypeToLocalizationId[resultData.transactionType],
                ),
              }),
            );
          } else {
            $toast.error(resultData.errorCode + " - " + resultData.msg);
          }
        }),
      );
    },
  },
});
