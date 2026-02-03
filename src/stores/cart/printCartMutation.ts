import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import type { PrintDocumentsMutationVariables, ReturnDepositInput } from "@/model/generated/graphql";
import { useMutation } from "@/utils/Apollo";
import { moneyValueToString } from "@/utils/DataParsingService";
import { toastError } from "@/utils/ResultWrapper";
import { useAccounting } from "../accounting";
import { useOwnTransactions } from "../ownTransactions";
import { useToasts } from "../toasts";

export const printCartWithTag = async (
  tag: string,
  deposits: string[][],
  donation: number,
  documentIds: PrintDocumentsMutationVariables["documentIds"],
  totalPrice: number,
  forceDepositsAndRewards: boolean,
  returnedDeposits: ReturnDepositInput[],

) => {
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

  const $toast = useToasts();
  const { accounting, printer, paymentMethod } = useAccounting().selected!;

  if (
    accounting === undefined
  ) {
    $toast.error($t("accounting.noAccountingPositionSelectedMessage"));
    return false;
  }
  if (printer === undefined) {
      $toast.error($t("accounting.noPrinterSelectedMessage"));
      return false;
    }
  if (paymentMethod === undefined) {
    $toast.error($t("accounting.noPaymentMethodSelectedMessage"));
      return false;
  }
  const result = await printCartMutation.mutate({
    paymentMethodId: paymentMethod.id,
    accountingPositionId: accounting.id,
    printerId: printer.id,
    deposits,
    tag,
    donation,
    documentIds,
    totalPrice,
    returnedDeposits,
    forceDepositsAndRewards
  });

  const data = toastError(result);
  if (!data) return false;
  if (data.printDocuments.__typename !== "TransactionList") {
    $toast.error(
      `${data.printDocuments.errorCode} - ${data.printDocuments.msg}`,
    );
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
