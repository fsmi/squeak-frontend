import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  type Customer,
  type PrintDocumentsMutationVariables,
  type ReturnDepositInput,
} from "@/model/generated/graphql";
import { useMutation } from "@/utils/Apollo";
import { moneyValueToString } from "@/utils/DataParsingService";
import { toastError } from "@/utils/ResultWrapper";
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
      $customerId: CustomerId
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
        customerId: $customerId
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

export const printCartWithTag = async (
  tag: string,
  deposits: string[][],
  donation: number,
  documentIds: PrintDocumentsMutationVariables["documentIds"],
  totalPrice: number,
  forceDepositsAndRewards: boolean,
  returnedDeposits: ReturnDepositInput[],
  customerId?: Customer['identifier']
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
    customerId
  });

  const data = toastError(result);
  if (!data) return false;
  if (data.printDocuments.__typename !== "TransactionList") {
    if (data.printDocuments.errorCode === "EMPTY_TAG") {
      $toast.userError(
        `${data.printDocuments.errorCode} - ${data.printDocuments.msg}`,
      );
    } else {
      $toast.error(
        `${data.printDocuments.errorCode} - ${data.printDocuments.msg}`,
      );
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
