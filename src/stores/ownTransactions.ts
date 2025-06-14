import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import type {
  AccountingPosition,
  Lecture,
  Maybe,
  Transaction,
  TransactionFilter,
} from "@/model/generated/graphql";
import { useMutation, useQueryV } from "@/utils/Apollo";
import { useCatchError, useQueryResult } from "@/utils/ResultWrapper";
import { TransactionTypeToLocalizationId } from "@/utils/TransactionType";
import { defineStore } from "pinia";
import { ref } from "vue";
import { useToasts } from "./toasts";

const TAG = "OwnTransactionsStore";

export type StoredTransaction = Omit<
  Transaction,
  "lectures" | "accountingPosition"
> & {
  lectures?: Maybe<Pick<Lecture, "displayName">[]>;
  accountingPosition: Pick<AccountingPosition, "id" | "name">;
};

const queryTransactions = graphql(`
  query ownTransactionsFiltered(
    $filters: [TransactionFilter!]!
    $cursor: Cursor
    $count: Int!
  ) {
    ownTransactions(filters: $filters, cursor: $cursor, count: $count) {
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
        isUndone
        isStorno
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

export const useOwnTransactions = defineStore({
  id: "ownTransactions",
  state: () => {
    const data = ref<StoredTransaction[]>([]);
    const cursor = ref<unknown>(null);
    const query = useQueryV(queryTransactions, {
      filters: initialFilter.value,
      count: initialAmount.value,
    });
    useQueryResult(query, (result) => {
      debug(TAG, `retreived own transactions`, { length: result.ownTransactions.results.length })
      data.value = [...result.ownTransactions.results];
      cursor.value = result.ownTransactions;
    })
    query.start();
    return {
      query,
      data,
      cursor,
    };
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
              transaction.isUndone = true;
            }

            info(TAG, `transaction ${transactionId} undone`);
            debug(TAG, `transaction data`, { transaction });
            $toast.success(
              $t("transactions.transactionUndoneToastMessage", {
                transactionType: $t(
                  TransactionTypeToLocalizationId[resultData.transactionType],
                ),
              }),
            );
          } else {
            error(TAG, `could not undo transaction ${transactionId}`, resultData)
            $toast.error(resultData.errorCode + " - " + resultData.msg);
          }
        }),
      );
    },
  },
});
