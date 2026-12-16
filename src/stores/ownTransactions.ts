import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  type AccountingPosition,
  type Lecture,
  type Maybe,
  type PaymentMethod,
  type Transaction,
  type TransactionFilter,
} from "@/model/generated/graphql";
import {
  useMutation,
  useQueryVOptions,
  type GraphqlResponseType,
  type GraphqlVariables,
} from "@/utils/Apollo";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import { TransactionTypeToLocalizationId } from "@/utils/TransactionType";
import type { ErrorLike } from "@apollo/client";
import type {
  UseMutationReturn,
  UseQueryReturn,
} from "@vue/apollo-composable/compat";
import type { GraphQLError } from "graphql";
import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import { useAuth } from "./auth";
import { useToasts } from "./toasts";

const TAG = "OwnTransactionsStore";

export type StoredTransaction = Omit<
  Transaction,
  "lectures" | "accountingPosition" | "serialId" | "paymentMethod"
> & {
  lectures?: Maybe<Pick<Lecture, "displayName">[]>;
  accountingPosition: Pick<AccountingPosition, "id" | "name">;
  paymentMethod: Pick<AccountingPosition, "id" | "name">;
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
        paymentMethod {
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
    mutation undoTransaction(
      $transactionId: TransactionId!
      $paymentMethodId: PaymentMethodId
      $force: Boolean
    ) {
      undoTransaction(
        transactionId: $transactionId
        paymentMethodId: $paymentMethodId
        force: $force
      ) {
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
          paymentMethod {
            id
            name
          }
        }
        ... on RevertInvoicePrintJobError {
          errorCode
          msg
          printJobId
        }
        ... on PaymentMethodNegativePriceError {
          errorCode
          msg
        }
        ... on GeneralError {
          errorCode
          msg
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);

export type OwnTransactionQueryResult = GraphqlResponseType<
  UseQueryReturn<
    typeof queryTransactions,
    GraphqlVariables<typeof queryTransactions>
  >
>;

export type UndoTransactionErrors =
  | ErrorLike
  | GraphQLError
  | Extract<
      GraphqlResponseType<typeof undoMutation>["undoTransaction"],
      { __typename?: `${string}Error` | `${string}Revert` }
    >;

export const initialFilter = ref<TransactionFilter[]>([]);
export const initialAmount = ref(10);

const $auth = useAuth();
export const useOwnTransactions = defineStore("ownTransactions", () => {
  // ------------ state -----------------
  const data = ref<StoredTransaction[]>([]);
  const cursor = ref<unknown>(null);

  const state = { data, cursor, isUndoing: undoMutation.loading };
  const onFetchListener = ref<(result: OwnTransactionQueryResult) => void>(
    () => {},
  );
  const onNewLocalTransaction = ref<() => void>(() => {});
  const queryEnabled = ref(false);

  // query setup
  const query = useQueryVOptions(
    queryTransactions,
    {
      cursor: undefined as unknown,
      filters: initialFilter.value,
      count: initialAmount.value,
    },
    { enabled: queryEnabled },
  );
  useQueryResult(
    query,
    (result) => {
      debug(TAG, `retreived own transactions`, {
        length: result.ownTransactions.results.length,
      });
      onFetchListener.value(result);
      data.value = [...result.ownTransactions.results];
      cursor.value = result.ownTransactions.cursor;
    },
    false,
  );
  // The ownTransactions api is only accessible to authenticated users, even if the permission is granted.
  if ($auth.hasPermission(Permission.QueryFinanceDataById) && $auth.isUser) {
    info(TAG, "initial ownTransactions query as permission granted");
    queryEnabled.value = true;
    query.start();
    $auth.$subscribe(() => query.refetch());
  }

  // --------------- mutation setup --------------------
  // undo mutation
  const undoTransaction = ref<
    (typeof undoMutation extends UseMutationReturn<infer _T, infer V>
      ? V
      : never) & {
      onResult: (transaction: StoredTransaction) => void;
      onError: (error: UndoTransactionErrors) => void;
    }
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
    const { transactionId, onError, onResult } = undoTransaction.value!;

    if (resultData.__typename === "Transaction") {
      const index = data.value.findIndex((trans) => trans.id === transactionId);
      if (index >= 0) {
        data.value[index] = { ...data.value[index], isUndone: true };
      }
      data.value = [resultData, ...data.value];
      onNewLocalTransaction.value();

      info(TAG, `transaction ${transactionId} undone`);
      debug(TAG, `transaction data`, { transaction: data.value[index] });
      useToasts().success(
        $t("transactions.transactionUndoneToastMessage", {
          transactionType: $t(
            TransactionTypeToLocalizationId[resultData.transactionType],
          ),
        }),
      );
      onResult(resultData);
    } else {
      error(TAG, `could not undo transaction ${transactionId}`, resultData);
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
      onError(resultData);
    }
  });

  // ------- actions -----------
  async function undo(
    transactionId: Transaction["id"],
    paymentMethodId?: PaymentMethod["id"],
    force?: boolean,
  ) {
    const promise = new Promise((resolve, reject) => {
      if (!$auth.hasPermission(Permission.UndoTransactions)) {
        error(TAG, "tried to undo transaction without permission", {
          transactionId,
        });
        reject();
        return null;
      }
      undoTransaction.value = {
        transactionId,
        paymentMethodId,
        force,
        onResult: (transaction) => resolve(transaction),
        onError: (error) => reject(error),
      };
    });
    return promise;
  }

  function add(...transaction: Omit<StoredTransaction, "undone">[]) {
    const newTransactions = transaction.map((trans) => ({
      ...trans,
      undone: false,
      lectures: trans.lectures?.map((lecture) => {
        return { displayName: lecture.displayName };
      }),
    }));
    data.value = [...newTransactions, ...data.value];
    onNewLocalTransaction.value();
  }

  function clear() {
    data.value = [];
  }

  function refetch(options?: {
    filters?: TransactionFilter[];
    next?: boolean;
    count?: number;
  }) {
    if (!$auth.hasPermission(Permission.QueryFinanceDataById)) {
      error(
        TAG,
        "attempted to refetch own transactions without permission",
      ).then(() =>
        debug(TAG, "refetch parameters", {
          options,
        }),
      );
      return null;
    }
    info(TAG, "Refetching own transactions");
    cursor.value = options?.next ? cursor.value : null;
    query.refetch({
      filters: options?.filters ?? [],
      cursor: cursor.value,
      count: options?.count ?? initialAmount.value,
    });
  }

  const actions = { undo, add, clear, refetch };

  const byId = computed<{ [id: StoredTransaction["id"]]: StoredTransaction }>(
    () => data.value.reduce((acc, cur) => ({ ...acc, [cur.id]: cur }), {}),
  );

  return {
    ...state,
    ...actions,
    isQuerying: query.loading,
    onFetchListener,
    onNewLocalTransaction,
    byId,
  };
});
