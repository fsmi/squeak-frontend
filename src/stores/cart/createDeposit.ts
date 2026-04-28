import { graphql } from "@/model/generated";
import { useMutation } from "@/utils/Apollo";
import { useAccounting } from "../accounting";
import { useToasts } from "../toasts";
import { useI18n } from "vue-i18n";
import { useMutationResult } from "@/utils/ResultWrapper";
import { useOwnTransactions } from "../ownTransactions";
import { moneyValueToString } from "@/utils/DataParsingService";
import type { Lecture } from "@/model/generated/graphql";

export const createDepositMutation = useMutation(
  graphql(`
    mutation createDeposit(
      $data: DepositInput!
      $paymentMethodId: PaymentMethodId!
      $accountingPositionId: AccountingPositionId!
    ) {
      createDeposit(
        data: $data,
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
            serialId
            username
            taxes
            timestamp
            transactionType
            value
        }
      }
    }  
  `)
)

let resultPromise: { 
  reject: () => void;
  resolve: () => void;
 } | undefined = undefined
useMutationResult(createDepositMutation, (result) => {
  const $toast = useToasts();
  const { t } = useI18n();
  if (result.createDeposit.__typename === "Transaction") {
      useOwnTransactions().add(result.createDeposit);
      $toast.success(
        t("checkout.createDepositSuccessfull", {
          value: moneyValueToString(result.createDeposit.value),
        }),
      );
      if (resultPromise !== undefined) {
        resultPromise.resolve()
      }
      return
    } else {
      $toast.error(
        result.createDeposit.errorCode + ": " + result.createDeposit.msg,
      );
      if (resultPromise !== undefined) {
        resultPromise.reject()
      }
      return
    }
})


export const createDeposit = async (tag: string, lectureIds: Lecture['id'][], comment: string | undefined = undefined) => {
  const { accounting, paymentMethod } = useAccounting().selected;
  const $toast = useToasts();
  const { t } = useI18n();
  if (accounting === undefined || paymentMethod === undefined) {
    $toast.error(t("accounting.noAccountingPositionSelectedMessage"));
    return false;
  }
  const promise = new Promise<void>((resolve, reject) => resultPromise = { 
    resolve, 
    reject 
  })

  const data = { tag, lectureIds, comment }
  if (!comment) {
    delete data.comment
  }

  createDepositMutation.mutate({
    accountingPositionId: accounting.id,
    paymentMethodId: paymentMethod.id,
    data
  })

  return promise;
}