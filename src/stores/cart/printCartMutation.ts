import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  type PrintDocumentsMutation,
  type PrintDocumentsMutationVariables,
  type ReturnDepositInput,
} from "@/model/generated/graphql";
import { useMutation } from "@/utils/Apollo";
import { moneyValueToString } from "@/utils/DataParsingService";
import { handleError } from "@/utils/ResultWrapper";
import type { ApolloError } from "@apollo/client";
import type { GraphQLError } from "graphql";
import { useAccounting } from "../accounting";
import { useAuth } from "../auth";
import { useOwnTransactions } from "../ownTransactions";
import { useToasts } from "../toasts";

const printCartMutation = useMutation(
  graphql(`
    mutation printDocuments(
      $paymentMethodId: PaymentMethodId!
      $accountingPositionId: AccountingPositionId!
      $deposits: [[LectureId!]!]!
      $documentIds: [DocumentId!]!
      $printerId: PrinterId!
      $tag: String!
      $donation: Money!
      $totalPrice: Money!
      $forceDepositsAndRewards: Boolean!
      $returnedDeposits: [ReturnDepositInput!]!
      $canQueryFinanceData: Boolean!
    ) {
      printDocuments(
        paymentMethodId: $paymentMethodId
        accountingPositionId: $accountingPositionId
        deposits: $deposits
        donation: $donation
        documentIds: $documentIds
        printerId: $printerId
        tag: $tag
        totalPrice: $totalPrice
        forceDepositsAndRewards: $forceDepositsAndRewards
        returnedDeposits: $returnedDeposits
      ) {
        __typename
        ... on Error {
          msg
          errorCode
        }
        ... on PriceError {
          msg
          errorCode
          correctPrice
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
            isUndone
            isStorno
            lectures {
              displayName
            }
            netValue
            serialId @include(if: $canQueryFinanceData)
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

export const isPrinting = printCartMutation.loading;

export type PrintDocumentsMutationErrors =
  | ApolloError
  | GraphQLError
  | Extract<
      PrintDocumentsMutation["printDocuments"],
      { __typename: `${string}Error` }
    >;
export const printCartWithTag = async (
  tag: string,
  deposits: string[][],
  donation: number,
  documentIds: PrintDocumentsMutationVariables["documentIds"],
  totalPrice: number,
  forceDepositsAndRewards: boolean,
  returnedDeposits: ReturnDepositInput[],
  errorListener?: (error: PrintDocumentsMutationErrors) => void,
) => {
  const $toast = useToasts();
  const $auth = useAuth();
  const { accounting, printer, paymentMethod } = useAccounting().selected!;

  if (accounting === undefined) {
    $toast.userError($t("accounting.noAccountingPositionSelectedMessage"));
    return false;
  }
  if (printer === undefined) {
    $toast.userError($t("accounting.noPrinterSelectedMessage"));
    return false;
  }
  if (paymentMethod === undefined) {
    $toast.userError($t("accounting.noPaymentMethodSelectedMessage"));
    return false;
  }
  printCartMutation.onError((error) => handleError(error, errorListener));
  const result = await printCartMutation.mutate({
    paymentMethodId: paymentMethod.id,
    accountingPositionId: accounting.id,
    printerId: printer.id,
    deposits,
    tag,
    donation: donation ?? 0,
    documentIds,
    totalPrice,
    returnedDeposits,
    forceDepositsAndRewards,
    canQueryFinanceData: $auth[Permission.QueryFinanceData],
  });

  const data = handleError(result, errorListener);

  if (!data) return false;
  if (data.printDocuments.__typename !== "TransactionList") {
    if (data.printDocuments.errorCode === "EMPTY_TAG") {
      if (errorListener === undefined) {
        $toast.userError(
          `${data.printDocuments.errorCode} - ${data.printDocuments.msg}`,
        );
      } else {
        errorListener(data.printDocuments);
      }
    } else if (data.printDocuments.__typename === "PriceError") {
      if (errorListener === undefined) {
        $toast.userError(
          `${data.printDocuments.errorCode} - ${data.printDocuments.msg} \n ${data.printDocuments.correctPrice}`,
        );
      } else {
        errorListener(data.printDocuments);
      }
    } else {
      if (errorListener === undefined) {
        $toast.error(
          `${data.printDocuments.errorCode} - ${data.printDocuments.msg}`,
        );
      } else {
        errorListener(data.printDocuments);
      }
    }
    return false;
  }

  const $transactions = useOwnTransactions();

  $transactions.add(...data.printDocuments.transactions);
  $toast.success(
    $t("cart.printedOrderToastMessage", {
      tag,
      price: moneyValueToString(
        data.printDocuments.transactions.reduce<number>((sum, current) => {
          return sum + current.value;
        }, 0),
      ),
    }),
  );
  return true;
};
