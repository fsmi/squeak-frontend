<template>
  <v-form>
    <v-card class="ma-2 rounded-lg" elevation="0">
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
          <v-col>
            <Accounting
              hide-details
              variant="filled"
              @update="accounting = $event"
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
              @update="comment = $event"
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
            !accounting || (comment?.trim().length ?? 0) === 0 || !isNecessary
          "
          @click="submit"
          >{{ $t("accounting.correction.submitLabel") }}</v-btn
        >
      </v-container>
    </v-card>
  </v-form>
</template>
<script setup lang="ts">
import { useMutation } from "@vue/apollo-composable";
import { graphql } from "@/model/generated/gql";
import CommentForm from "../form/CommentForm.vue";
import { ref } from "vue";
import Accounting from "./Accounting.vue";
import MoneyForm from "@/components/form/MoneyForm.vue";
import {
  useAccounting,
  type AccountingPrinterPosition,
} from "@/stores/accounting";
import { useOwnTransactions } from "@/stores/ownTransactions";
import { useCatchError } from "@/utils/ResultWrapper";
import { useToasts } from "@/stores/toasts";
import { useI18n } from "vue-i18n";
import { moneyValueToHumanReadableString } from "@/utils/DataParsingService";

const comment = ref<string>();
const value = ref<number>(0);
const accounting = ref<AccountingPrinterPosition>();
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
    ) {
      recordAccountingCorrection(
        amount: $amount
        accountingPositionId: $accountingPositionId
        paymentMethodId: $paymentMethodId
      ) {
        __typename
        ... on Transaction {
          id
          serialId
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
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);

const submit = () => {
  const amount = value.value;
  const accountingName = accounting.value!.accounting.name;
  mutation
    .mutate({
      amount: value.value,
      // submit is only callable if an accounting position is set
      accountingPositionId: accounting.value!.accounting.id,
      // TODO: Use correct paymentMethod id.
      paymentMethodId: useAccounting().defaultPaymentMethod!.id,
    })
    .then((result) =>
      useCatchError(result, (data) => {
        const resultData = data.recordAccountingCorrection;

        if (resultData.__typename === "Transaction") {
          $transactions.add(resultData);
          $toast.success(
            $t("accounting.correction.transactionAccountingCorrectionToast", {
              accountingName,
              amount: moneyValueToHumanReadableString(amount),
            }),
          );
        } else {
          $toast.error(resultData.errorCode + " - " + resultData.msg);
        }
      }),
    );
};
</script>
