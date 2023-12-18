import { apolloClient } from "@/apollo";
import { graphql } from "@/model/generated";
import type { Lecture, Maybe, Transaction } from "@/model/generated/graphql";
import { useCatchError } from "@/utils/ResultWrapper";
import { provideApolloClient, useMutation } from "@vue/apollo-composable";
import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import { useToasts } from "./toasts";
import { useI18n } from "vue-i18n";
import { TransactionTypeToLocalizationId } from "@/utils/TransactionType";

export type StoredTransaction = Omit<Transaction, "lectures"> & {
    undone: boolean;
    lectures?: Maybe<Pick<Lecture, "displayName">[]>;
  };

  const transactionMutation = provideApolloClient(apolloClient)(() => useMutation(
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
  ));


export const useTransactions = defineStore({
    id: 'transactions',
    state: () => ({
        transactions: useLocalStorage<StoredTransaction[]>('transactions', []),
    }),
    actions: {
        add(...transaction: Omit<StoredTransaction, 'undone'>[]) {
            this.transactions.push(...transaction.map((trans) => ({
                ...trans,
                undone: false,
                lectures: trans.lectures?.map((lecture) => {
                    return {displayName: lecture.displayName}
                })
            })))
        },
        clear() {
            this.transactions = []
        },
        undo(transactionId: string){
            transactionMutation.mutate({transactionId}).then((result) => 
                useCatchError(result, (data) => {
                    const resultData = data.undoTransaction;
                    const $toast = useToasts();
                    const $i18n = useI18n();

                    if (resultData.__typename === 'Transaction') {
                        const transaction = this.transactions.find((trans) => trans.id === transactionId);
                        if (transaction !== undefined) {
                            transaction.undone = true;
                        }
                        $toast.success(
                            $i18n.t("transactions.transactionUndoneToastMessage", {
                                transactionType: $i18n.t(
                                    TransactionTypeToLocalizationId[resultData.transactionType],
                                ),
                            }),
                        )
                    } else {
                        $toast.error(resultData.errorCode + " - " + resultData.msg);
                    }
                })
            )
        }
    }
})