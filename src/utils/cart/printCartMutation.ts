import { useMutation } from "@vue/apollo-composable";
import { toastError } from "@/utils/ResultWrapper";
import { graphql } from "@/model/generated";
import type { PrintDocumentsMutationVariables } from "@/model/generated/graphql";
import { moneyValueToString } from "@/utils/DataParsingService";

import { useCartStore } from "@/stores";

export const printCartWithTag = async (
  tag: string,
  deposits: string[][],
  donation: number,
  documentIds: PrintDocumentsMutationVariables["documentIds"],
  totalPrice: number,
) => {
  const printCartMutation = useMutation(
    graphql(`
      mutation printDocuments(
        $accountingPositionId: AccountingPositionId!
        $deposits: [[LectureId!]!]!
        $documentIds: [DocumentId!]!
        $printerId: PrinterId!
        $tag: String!
        $donation: Money!
        $totalPrice: Money!
      ) {
        printDocuments(
          accountingPositionId: $accountingPositionId
          deposits: $deposits
          donation: $donation
          documentIds: $documentIds
          printerId: $printerId
          tag: $tag
          totalPrice: $totalPrice
        ) {
          __typename
          ... on Error {
            msg
            errorCode
          }
          ... on TransactionList {
            transactions {
              accountingPosition {
                id
                name
                billingPoints {
                  id
                  timestamp
                }
              }
              associatedTag
              id
              lectures {
                displayName
              }

              netValue
              serialId
              username
              taxes
              timestamp
              transactionType
              value
            }
          }
        }
      }
    `),
  );

  const cart = useCartStore();
  const accountingPositionId = cart.accounting.getAccountingPosition();
  const printerId = cart.accounting.getPrinter();

  if (accountingPositionId === undefined || printerId === undefined) {
    // $toast.error($i18n.t("accounting.noAccountingPositionSelectedMessage"));
    return false;
  }
  const result = await printCartMutation.mutate({
    accountingPositionId,
    printerId,
    deposits,
    tag,
    donation,
    documentIds,
    totalPrice,
  });

  const data = toastError(result);
  if (!data) return false;
  if (data.printDocuments.__typename !== "TransactionList") {
    // $toast.error(
    //   `${data.printDocuments.errorCode} - ${data.printDocuments.msg}`,
    // );
    return false;
  }

  // $transactions.addTransactionBatch(data.printDocuments.transactions);
  // $toast.success(
  //   $i18n.t("cart.printedOrderToastMessage", {
  //     tag,
  //     price: moneyValueToString(
  //       data.printDocuments.transactions.reduce<number>((sum, current) => {
  //         return sum + current.value;
  //       }, 0),
  //     ),
  //   }),
  // );
  return true;
};
