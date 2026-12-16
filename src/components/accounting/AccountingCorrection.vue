<template>
  <v-form>
    <v-card class="my-2 rounded-lg" elevation="0">
      <v-card-title
        class="text-wrap font-weight-bold d-flex justify-space-between"
      >
        {{ $t("accounting.correction.titleLabel") }}
      </v-card-title>
      <v-container>
        <v-row>
          <v-col>{{ $t("accounting.correction.describtion") }}</v-col>
        </v-row>
        <v-row>
          <v-col>
            <MoneyForm
              v-model="value"
              density="default"
              :label="$t(`accounting.correction.amount.label`)"
              :tooltip="$t(`accounting.correction.amount.tooltip`)"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <Accounting
              hide-details
              :accounting="undefined"
              variant="filled"
              select-payment-method
              @update="
                ({ accounting, paymentMethod }) => {
                  if (accounting && paymentMethod) {
                    accountingInfo = { accounting, paymentMethod };
                  }
                }
              "
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <CommentForm
              class="w-100"
              :label="$t(`accounting.correction.comment.label`)"
              :tooltip="$t(`accounting.correction.comment.tooltip`)"
              :comment="comment"
              :rules="[
                (value: string) =>
                  value?.trim().length > 0 || 'Provide an explanation',
              ]"
              @update:model-value="comment = $event"
            />
          </v-col>
        </v-row>
        <v-row>
          <v-col>
            <v-checkbox
              v-model="isNecessary"
              :label="$t('accounting.correction.isNecessaryLabel')"
            />
          </v-col>
        </v-row>
        <v-btn
          color="primary"
          :disabled="
            !accountingInfo ||
            (comment?.trim()?.length ?? 0) === 0 ||
            !isNecessary
          "
          @click="submit"
          >{{ $t("accounting.correction.submitLabel") }}</v-btn
        >
      </v-container>
    </v-card>
  </v-form>
</template>
<script setup lang="ts">
import { useMutation } from "@vue/apollo-composable/compat";
import { graphql } from "@/model/generated/gql";
import CommentForm from "../form/CommentForm.vue";
import { ref } from "vue";
import Accounting from "./Accounting.vue";
import MoneyForm from "@/components/form/MoneyForm.vue";
import { type AccountingPrinterPosition } from "@/stores/accounting";
import { useOwnTransactions } from "@/stores/ownTransactions";
import { useMutationResult } from "@/utils/ResultWrapper";
import { useToasts } from "@/stores/toasts";
import { useI18n } from "vue-i18n";
import { moneyValueToHumanReadableString } from "@/utils/DataParsingService";
import { Permission } from "@/model/generated/graphql.js";
import { useAuth } from "@/stores/auth.js";

const TAG = "AccountingCorrection";

const comment = ref<string>();
const value = ref<number>(0);
const accountingInfo = ref<Omit<AccountingPrinterPosition, "printer">>();
const isNecessary = ref(false);

const $transactions = useOwnTransactions();
const $toast = useToasts();
const { t: $t } = useI18n();

// TODO: use comment if api supports it
const mutation = useMutation(
  graphql(`
    mutation accountingCorrection(
      $amount: Money!
      $accountingPositionId: AccountingPositionId!
      $paymentMethodId: PaymentMethodId!
      $canQueryFinanceData: Boolean!
    ) {
      recordAccountingCorrection(
        amount: $amount
        accountingPositionId: $accountingPositionId
        paymentMethodId: $paymentMethodId
      ) {
        __typename
        ... on Transaction {
          id
          serialId @include(if: $canQueryFinanceData)
          value
          netValue
          isUndone
          isStorno
          taxes
          associatedTag
          transactionType
          timestamp
          username
          accountingPosition {
            id
            name
          }
          paymentMethod {
            id
            name
          }
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);

useMutationResult(mutation, (data) => {
  const resultData = data.recordAccountingCorrection;

  if (resultData.__typename === "Transaction") {
    $transactions.add(resultData);
    info(TAG, `Successfully corrected accounting`).then(() =>
      debug(TAG, `Mutation response`, resultData),
    );
    $toast.success(
      $t("accounting.correction.transactionAccountingCorrectionToast", {
        accountingPosition: resultData.accountingPosition.name,
        amount: moneyValueToHumanReadableString(resultData.value),
      }),
    );
  } else {
    error(TAG, `Failed correcting accounting`, resultData);
    $toast.error(resultData.errorCode + " - " + resultData.msg);
  }
});

const submit = () => {
  info(
    TAG,
    `Attempting to manually correct accounting by ${moneyValueToHumanReadableString(
      value.value,
    )}`,
  ).then(() =>
    debug(TAG, `Mutation parameters`, {
      amount: value.value,
      position: accountingInfo.value!.accounting,
      paymentMethod: accountingInfo.value!.paymentMethod.id,
    }),
  );
  mutation.mutate({
    amount: value.value,
    // submit is only callable if an accounting position is set
    accountingPositionId: accountingInfo.value!.accounting.id,
    // TODO: Use correct paymentMethod id.
    paymentMethodId: accountingInfo.value!.paymentMethod.id,
    canQueryFinanceData: useAuth()[Permission.QueryFinanceData],
  });
};
</script>
