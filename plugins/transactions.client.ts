import { defineNuxtPlugin, useState } from "#app";
import { useMutation } from "@vue/apollo-composable";
import { useCatchError } from "~/composables/ResultWrapper";
import { graphql } from "~/model/generated";
import { Lecture, Maybe, Transaction } from "~/model/generated/graphql";
import { TransactionTypeToLocalizationId } from "~/utils/TransactionType";

const TRANSACTION_STORAGE_IDENTIFIER = "TransactionVars";
export type StoredTransaction = Omit<Transaction, "lectures"> & {
  undone: boolean;
  lectures?: Maybe<Pick<Lecture, "displayName">[]>;
};
export default defineNuxtPlugin((nuxtApp) => {
  const useTransactions = () =>
    useState<StoredTransaction[]>(TRANSACTION_STORAGE_IDENTIFIER, () => {
      return JSON.parse(
        sessionStorage.getItem(TRANSACTION_STORAGE_IDENTIFIER) || "[]"
      );
    });

  const addTransaction = (transaction: Omit<StoredTransaction, "undone">) => {
    useTransactions().value.push({
      ...transaction,
      undone: false,
      lectures: transaction.lectures?.map((lecture) => {
        return { displayName: lecture.displayName };
      }),
    });
    sessionStorage.setItem(
      TRANSACTION_STORAGE_IDENTIFIER,
      JSON.stringify(useTransactions().value)
    );
  };

  const { mutate } = useMutation(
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
    `)
  );

  const undoTransaction = (transactionId: string) => {
    //TODO confirmation dialog
    mutate({ transactionId: transactionId }).then((result) =>
      useCatchError(result, (data) => {
        const resultData = data.undoTransaction;
        if (resultData.__typename === "Transaction") {
          const transaction = useTransactions().value.find((trans) => {
            return trans.id === transactionId;
          });
          if (transaction !== undefined) {
            transaction.undone = true;
            sessionStorage.setItem(
              TRANSACTION_STORAGE_IDENTIFIER,
              JSON.stringify(useTransactions().value)
            );
          }
          nuxtApp.$toast.success(
            nuxtApp.$i18n.t("transactions.transactionUndoneToastMessage", {
              transactionType: nuxtApp.$i18n.t(
                TransactionTypeToLocalizationId[resultData.transactionType]
              ),
            })
          );
        } else {
          nuxtApp.$toast.error(resultData.errorCode + " - " + resultData.msg);
        }
      })
    );
  };

  return {
    provide: {
      transactions: {
        getValue: useTransactions(),
        addTransaction,
        undoTransaction,
      },
    },
  };
});
