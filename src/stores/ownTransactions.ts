import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  type AccountingPosition,
  type Lecture,
  type Maybe,
  type Transaction,
  type TransactionFilter,
} from "@/model/generated/graphql";
import { useMutation, useQueryV } from "@/utils/Apollo";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import { TransactionTypeToLocalizationId } from "@/utils/TransactionType";
import type { UseMutationReturn } from "@vue/apollo-composable";
import { defineStore } from "pinia";
import { ref, watch } from "vue";
import { useAuth } from "./auth";
import { useToasts } from "./toasts";

const TAG = "OwnTransactionsStore";

export type StoredTransaction = Omit<
  Transaction,
  "lectures" | "accountingPosition" | "serialId"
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

const undoMutation = useMutation(
  graphql(`
    mutation undoTransaction($transactionId: TransactionId!) {
      undoTransaction(transactionId: $transactionId) {
        __typename
        ... on Transaction {
          id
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

const $auth = useAuth();
export const useOwnTransactions = defineStore("ownTransactions", () => {
  // ------------ state -----------------
  const data = ref<StoredTransaction[]>([]);
  const cursor = ref<unknown>(null);

  const state = { data, cursor, isUndoing: undoMutation.loading };

  // query setup
  const query = useQueryV(queryTransactions, {
    filters: initialFilter.value,
    count: initialAmount.value,
  });
  useQueryResult(query, (result) => {
    debug(TAG, `retreived own transactions`, {
      length: result.ownTransactions.results.length,
    });
    data.value = [...result.ownTransactions.results];
    cursor.value = result.ownTransactions;
  });
  // The ownTransactions api is only accessible to authenticated users, even if the permission is granted.
  if (
    $auth.hasPermission(Permission.QueryFinanceDataById) &&
    $auth.isAuthenticated
  ) {
    info(TAG, "initial ownTransactions query as permission granted");
    query.start();
  } else {
    query.stop();
  }

  // --------------- mutation setup --------------------
  // undo mutation
  const undoTransaction =
    ref<
      typeof undoMutation extends UseMutationReturn<infer _T, infer V>
        ? V
        : never
    >();
  watch(undoTransaction, async () => {
    if (undoTransaction.value !== undefined) {
      await debug(
        TAG,
        `Attempting to undo transaction ${undoTransaction.value.transactionId}`,
      );
      await undoMutation.mutate(undoTransaction.value);
      undoTransaction.value = undefined;
    }
  });
  useMutationResult(undoMutation, (result) => {
    const resultData = result.undoTransaction;
    const { transactionId } = undoTransaction.value!;

    if (resultData.__typename === "Transaction") {
      const index = data.value.findIndex((trans) => trans.id === transactionId);
      if (index >= 0) {
        data.value[index] = { ...data.value[index], isUndone: true };
      }
      data.value.push(resultData);

      info(TAG, `transaction ${transactionId} undone`);
      debug(TAG, `transaction data`, { transaction: data.value[index] });
      useToasts().success(
        $t("transactions.transactionUndoneToastMessage", {
          transactionType: $t(
            TransactionTypeToLocalizationId[resultData.transactionType],
          ),
        }),
      );
    } else {
      error(TAG, `could not undo transaction ${transactionId}`, resultData);
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
    }
  });

  // ------- actions -----------
  async function undo(transactionId: Transaction["id"]) {
    if (!$auth.hasPermission(Permission.UndoTransactions)) {
      error(TAG, "tried to undo transaction without permission", {
        transactionId,
      });
      return null;
    }
    undoTransaction.value = { transactionId };
    return undoTransaction.value;
  }

  function add(...transaction: Omit<StoredTransaction, "undone">[]) {
    data.value.push(
      ...transaction.map((trans) => ({
        ...trans,
        undone: false,
        lectures: trans.lectures?.map((lecture) => {
          return { displayName: lecture.displayName };
        }),
      })),
    );
  }

  function clear() {
    data.value = [];
  }

  const actions = { undo, add, clear };

  return { ...state, ...actions };
});
