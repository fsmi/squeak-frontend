import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import { useMutation } from "@/utils/Apollo";
import {
  getCombinedNameString,
  moneyValueToString,
} from "@/utils/DataParsingService";
import { useCatchErrorResult } from "@/utils/ResultWrapper";
import { useAccounting } from "../accounting";
import { useOwnTransactions } from "../ownTransactions";
import { useToasts } from "../toasts";

const { mutate: mutateReturnDeposit } = useMutation(
  graphql(`
    mutation returnDeposit(
      $paymentMethodId: PaymentMethodId!
      $accountingPositionId: AccountingPositionId!
      $depositId: DepositId!
      $force: Boolean!
      $uploadId: UploadId
      $customerId: CustomerId
    ) {
      returnDeposit(
        paymentMethodId: $paymentMethodId
        accountingPositionId: $accountingPositionId
        depositId: $depositId
        force: $force
        uploadId: $uploadId
        customerId: $customerId
      ) {
        __typename
        ... on Transaction {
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
          taxes
          timestamp
          transactionType
          value
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);

const { mutate: mutatePayoutReward } = useMutation(
  graphql(`
    mutation payoutReward(
      $paymentMethodId: PaymentMethodId!
      $accountingPositionId: AccountingPositionId!
      $uploadId: UploadId!
      $force: Boolean!
      $customerId: CustomerId
    ) {
      payoutReward(
        paymentMethodId: $paymentMethodId
        accountingPositionId: $accountingPositionId
        uploadId: $uploadId
        force: $force
        customerId: $customerId
      ) {
        __typename
        ... on Transaction {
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
          taxes
          timestamp
          transactionType
          value
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);

const $accounting = useAccounting();
const $transactions = useOwnTransactions();

export const payoutReward = async (uploadId: string, customerId?: string) => {
  const { accounting, paymentMethod } = $accounting.selected;
  const $toast = useToasts();
  if (accounting === undefined || paymentMethod === undefined) {
    $toast.error($t("accounting.noAccountingPositionSelectedMessage"));
    return false;
  }
  const result = await mutatePayoutReward({
    uploadId,
    force: false,
    accountingPositionId: accounting.id,
    paymentMethodId: paymentMethod.id,
    customerId: customerId
  });
  return (await useCatchErrorResult(result, (data) => {
    if (data.payoutReward.__typename === "Transaction") {
      $transactions.add(data.payoutReward);
      $toast.success(
        $t("depositReturn.payedOutRewardToastMessage", {
          lectures: getCombinedNameString(data.payoutReward.lectures),
          value: moneyValueToString(data.payoutReward.value),
        }),
      );
      return Promise.resolve(true);
    } else {
      $toast.error(data.payoutReward.errorCode + ": " + data.payoutReward.msg);
      return Promise.resolve(false);
    }
  })) as boolean;
};

export const returnDeposit = async (
  depositId: string,
  uploadId: string | null,
  force = false,
  customerId?: string
) => {
  const { accounting, paymentMethod } = $accounting.selected;
  const $toast = useToasts();
  if (accounting === undefined || paymentMethod === undefined) {
    $toast.error($t("accounting.noAccountingPositionSelectedMessage"));
    return false;
  }
  const result = await mutateReturnDeposit({
    depositId,
    uploadId,
    force,
    accountingPositionId: accounting?.id,
    paymentMethodId: paymentMethod.id,
    customerId
  });
  return (await useCatchErrorResult(result, (data) => {
    if (data.returnDeposit.__typename === "Transaction") {
      $transactions.add(data.returnDeposit);
      $toast.success(
        $t("depositReturn.returnedUploadToastMessage", {
          lectures: getCombinedNameString(data.returnDeposit.lectures),
          value: moneyValueToString(data.returnDeposit.value),
        }),
      );
      return Promise.resolve(true);
    } else {
      $toast.error(
        data.returnDeposit.errorCode + ": " + data.returnDeposit.msg,
      );
      return Promise.resolve(false);
    }
  })) as boolean;
};
