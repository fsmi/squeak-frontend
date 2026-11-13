import { graphql } from "@/model/generated";
import { Permission } from "@/model/generated/graphql";
import { useMutation } from "@/utils/Apollo";
import { moneyValueToString } from "@/utils/DataParsingService";
import { useMutationResult } from "@/utils/ResultWrapper";
import { useI18n } from "vue-i18n";
import { useAccounting } from "../accounting";
import { useAuth } from "../auth";
import { useOwnTransactions } from "../ownTransactions";
import { useToasts } from "../toasts";

export const recordDonationMutation = useMutation(
  graphql(`
    mutation recordDonation(
      $donation: Money!
      $paymentMethodId: PaymentMethodId!
      $accountingPositionId: AccountingPositionId!
      $canQueryFinanceData: Boolean!
    ) {
      recordDonation(
        amount: $donation
        paymentMethodId: $paymentMethodId
        accountingPositionId: $accountingPositionId
      ) {
        __typename
        ... on Error {
          msg
          errorCode
        }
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
          serialId @include(if: $canQueryFinanceData)
          username
          taxes
          timestamp
          transactionType
          value
        }
      }
    }
  `),
);

let resultPromise:
  | {
      reject: () => void;
      resolve: () => void;
    }
  | undefined = undefined;
useMutationResult(recordDonationMutation, (result) => {
  const $toast = useToasts();
  const { t } = useI18n();
  if (result.recordDonation.__typename === "Transaction") {
    useOwnTransactions().add(result.recordDonation);
    $toast.success(
      t("checkout.recordDonationSuccessfull", {
        value: moneyValueToString(result.recordDonation.value),
      }),
    );
    if (resultPromise !== undefined) {
      resultPromise.resolve();
    }
    return;
  } else {
    $toast.error(
      result.recordDonation.errorCode + ": " + result.recordDonation.msg,
    );
    if (resultPromise !== undefined) {
      resultPromise.reject();
    }
    return;
  }
});

export const recordDonation = async (donation: number) => {
  const { accounting, paymentMethod } = useAccounting().selected;
  const $toast = useToasts();
  const { t } = useI18n();
  if (accounting === undefined || paymentMethod === undefined) {
    $toast.error(t("accounting.noAccountingPositionSelectedMessage"));
    return false;
  }
  const promise = new Promise<void>(
    (resolve, reject) =>
      (resultPromise = {
        resolve,
        reject,
      }),
  );

  recordDonationMutation.mutate({
    accountingPositionId: accounting.id,
    paymentMethodId: paymentMethod.id,
    donation: donation,
    canQueryFinanceData: useAuth()[Permission.QueryFinanceData],
  });

  return promise;
};
