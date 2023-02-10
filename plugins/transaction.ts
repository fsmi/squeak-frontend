import { defineNuxtPlugin, useState } from "#app";
import { Transaction } from "~/model/generated/graphql";

const TRANSACTION_STORAGE_IDENTIFIER = "TransactionVars";

export default defineNuxtPlugin(() => {
  const useTransactions = () =>
    useState<Transaction[]>(TRANSACTION_STORAGE_IDENTIFIER, () =>
      JSON.parse(sessionStorage.getItem(TRANSACTION_STORAGE_IDENTIFIER) || "[]")
    );

  const addTransaction = (transaction: Transaction) => {
    useTransactions().value.push(transaction);
    sessionStorage.setItem(
      TRANSACTION_STORAGE_IDENTIFIER,
      JSON.stringify(useTransactions().value)
    );
  };

  return {
    provide: {
      transactions: { getValue: useTransactions, addTransaction },
    },
  };
});
