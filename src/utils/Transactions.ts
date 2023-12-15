// import { useMutation } from "@vue/apollo-composable";
// import { useCatchError } from "@/utils/ResultWrapper";
// import { graphql } from "@/model/generated";
// import type { Lecture, Maybe, Transaction } from "@/model/generated/graphql";
// import { TransactionTypeToLocalizationId } from "@/utils/TransactionType";

// const TRANSACTION_STORAGE_IDENTIFIER = "TransactionVars";
// export type StoredTransaction = Omit<Transaction, "lectures"> & {
//   undone: boolean;
//   lectures?: Maybe<Pick<Lecture, "displayName">[]>;
// };
// export default defineNuxtPlugin(() => {
//   const useTransactions = () =>
//     useState<StoredTransaction[]>(TRANSACTION_STORAGE_IDENTIFIER, () => {
//       return JSON.parse(
//         sessionStorage.getItem(TRANSACTION_STORAGE_IDENTIFIER) || "[]",
//       );
//     });
//   const persistTransactions = () =>
//     sessionStorage.setItem(
//       TRANSACTION_STORAGE_IDENTIFIER,
//       JSON.stringify(useTransactions().value),
//     );

//   const addTransaction = (transaction: Omit<StoredTransaction, "undone">) => {
//     useTransactions().value.push({
//       ...transaction,
//       undone: false,
//       lectures: transaction.lectures?.map((lecture) => {
//         return { displayName: lecture.displayName };
//       }),
//     });
//     persistTransactions();
//   };
//   const addTransactionBatch = (
//     transactions: Omit<StoredTransaction, "undone">[],
//   ) => {
//     useTransactions().value.push(
//       ...transactions.map<StoredTransaction>((trans) => {
//         return {
//           ...trans,
//           undone: false,
//           lectures: trans.lectures?.map((lecture) => {
//             return { displayName: lecture.displayName };
//           }),
//         };
//       }),
//     );
//     persistTransactions();
//   };
//   const clearTransactions = () => {
//     useTransactions().value = [];
//     persistTransactions();
//   };

//   const { mutate } = useMutation(
//     graphql(`
//       mutation undoTransaction($transactionId: TransactionId!) {
//         undoTransaction(transactionId: $transactionId) {
//           __typename
//           ... on Transaction {
//             id
//             transactionType
//           }
//           ... on Error {
//             errorCode
//             msg
//           }
//         }
//       }
//     `),
//   );

//   const undoTransaction = (transactionId: string) => {
//     //TODO confirmation dialog
//     mutate({ transactionId: transactionId }).then((result) =>
//       useCatchError(result, (data) => {
//         const resultData = data.undoTransaction;
//         const { $toast, $i18n } = useNuxtApp();
//         if (resultData.__typename === "Transaction") {
//           const transaction = useTransactions().value.find((trans) => {
//             return trans.id === transactionId;
//           });
//           if (transaction !== undefined) {
//             transaction.undone = true;
//             sessionStorage.setItem(
//               TRANSACTION_STORAGE_IDENTIFIER,
//               JSON.stringify(useTransactions().value),
//             );
//           }
//           $toast.success(
//             $i18n.t("transactions.transactionUndoneToastMessage", {
//               transactionType: $i18n.t(
//                 TransactionTypeToLocalizationId[resultData.transactionType],
//               ),
//             }),
//           );
//         } else {
//           $toast.error(resultData.errorCode + " - " + resultData.msg);
//         }
//       }),
//     );
//   };

//   return {
//     provide: {
//       transactions: {
//         getValue: useTransactions(),
//         addTransaction,
//         addTransactionBatch,
//         clearTransactions,
//         undoTransaction,
//       },
//     },
//   };
// });
