import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  type PrintDocumentsMutation,
  type PrintDocumentsMutationVariables,
  type ReturnDepositInput,
  type SubmitDocumentsPrintJobMutation,
} from "@/model/generated/graphql";
import { useMutation } from "@/utils/Apollo";
import { moneyValueToString } from "@/utils/DataParsingService";
import { handleError } from "@/utils/ResultWrapper";
import type { ErrorLike } from "@apollo/client";
import type { GraphQLError } from "graphql";
import { useAccounting } from "../accounting";
import { useAuth } from "../auth";
import { useOwnTransactions } from "../ownTransactions";
import { usePrintJobs } from "../printJob";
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
        ... on Error {
          msg
          errorCode
        }
        ... on StringTooLargeError {
          errorCode
          msg
        }
        ... on InvalidIdError {
          errorCode
          msg
        }
        ... on PaymentMethodNegativePriceError {
          errorCode
          msg
        }
        ... on GeneralError {
          errorCode
          msg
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
            }
            paymentMethod {
              id
              name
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
        ... on TransactionAbortedError {
          reason {
            errorCode
            msg
          }
          paymentMethodId
          printJobId
          undoPaymentMethodId
          abortedTransactions {
            accountingPosition {
              id
              name
            }
            paymentMethod {
              id
              name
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

const printCartMutationAsync = useMutation(
  graphql(`
    mutation submitDocumentsPrintJob(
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
      submitPrintDocumentsJob(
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
        ... on Error {
          msg
          errorCode
        }
        ... on StringTooLargeError {
          errorCode
          msg
        }
        ... on InvalidIdError {
          errorCode
          msg
        }
        ... on PaymentMethodNegativePriceError {
          errorCode
          msg
        }
        ... on GeneralError {
          errorCode
          msg
        }
        ... on PriceError {
          msg
          errorCode
          correctPrice
        }
        ... on PrintJob {
          id
          state
          created
          username
          numPages
          documents {
            lectures {
              displayName
            }
            examiners {
              displayName
            }
          }
          transactions {
            value
            associatedTag
            transactionType
            timestamp
            accountingPosition {
              id
              name
            }
            paymentMethod {
              id
              name
            }
          }
        }
        ... on TransactionAbortedError {
          reason {
            errorCode
            msg
          }
          paymentMethodId
          printJobId
          undoPaymentMethodId
          abortedTransactions {
            accountingPosition {
              id
              name
            }
            paymentMethod {
              id
              name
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
  | ErrorLike
  | GraphQLError
  | Extract<
      | PrintDocumentsMutation["printDocuments"]
      | SubmitDocumentsPrintJobMutation["submitPrintDocumentsJob"],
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
  job?: boolean,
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
  const mutation = job ? printCartMutationAsync : printCartMutation;
  mutation.onError((error) => handleError(error, errorListener));
  const result = await mutation.mutate({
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

  const data = handleError<
    PrintDocumentsMutation | SubmitDocumentsPrintJobMutation
  >(result, errorListener);

  if (!data) return false;
  if (job) {
    return handleAsyncPrintJob(
      tag,
      (data as SubmitDocumentsPrintJobMutation).submitPrintDocumentsJob,
      errorListener,
    );
  } else {
    return handleSyncPrintJob(
      tag,
      (data as PrintDocumentsMutation).printDocuments,
      errorListener,
    );
  }
};

const handleSyncPrintJob = (
  tag: string,
  data: PrintDocumentsMutation["printDocuments"],
  errorListener?: (error: PrintDocumentsMutationErrors) => void,
) => {
  const $toast = useToasts();
  if (data.__typename !== "TransactionList") {
    if (data.errorCode === "EMPTY_TAG") {
      if (errorListener === undefined) {
        $toast.userError(`${data.errorCode} - ${data.msg}`);
      } else {
        errorListener(data);
      }
    } else if (data.__typename === "PriceError") {
      if (errorListener === undefined) {
        $toast.userError(
          `${data.errorCode} - ${data.msg} \n ${data.correctPrice}`,
        );
      } else {
        errorListener(data);
      }
    } else {
      if (errorListener === undefined) {
        $toast.error(`${data.errorCode} - ${data.msg}`);
      } else {
        errorListener(data);
      }
    }
    return false;
  }

  const $transactions = useOwnTransactions();

  $transactions.add(...data.transactions);
  $toast.success(
    $t("cart.printedOrderToastMessage", {
      tag,
      price: moneyValueToString(
        data.transactions.reduce<number>((sum, current) => {
          return sum + current.value;
        }, 0),
      ),
    }),
  );
  return true;
};

const handleAsyncPrintJob = (
  tag: string,
  data: SubmitDocumentsPrintJobMutation["submitPrintDocumentsJob"],
  errorListener?: (error: PrintDocumentsMutationErrors) => void,
) => {
  const $toast = useToasts();
  if (data.__typename !== "PrintJob") {
    if (data.errorCode === "EMPTY_TAG") {
      if (errorListener === undefined) {
        $toast.userError(`${data.errorCode} - ${data.msg}`);
      } else {
        errorListener(data);
      }
    } else if (data.__typename === "PriceError") {
      if (errorListener === undefined) {
        $toast.userError(
          `${data.errorCode} - ${data.msg} \n ${data.correctPrice}`,
        );
      } else {
        errorListener(data);
      }
    } else {
      if (errorListener === undefined) {
        $toast.error(`${data.errorCode} - ${data.msg}`);
      } else {
        errorListener(data);
      }
    }
    return false;
  }

  const $printjobs = usePrintJobs();

  $printjobs.add(data);

  $toast.success(
    $t("cart.printedOrderToastMessage", {
      tag,
      price: moneyValueToString(
        data.transactions.reduce<number>((sum, current) => {
          return sum + current.value;
        }, 0),
      ),
    }),
  );
  return true;
};
