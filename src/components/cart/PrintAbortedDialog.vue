<template>
  <v-container>
    <v-row>
      <v-col>
        <v-alert
          type="error"
          :title="
            $t('cart.print.abortedErrorDialog.errorTitle', {
              error: error.errorCode,
            })
          "
        >
          {{ error.errorMessage ?? "" }}
        </v-alert>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" class="align-self-center">
        {{ $t("cart.print.abortedErrorDialog.transactionsMadeTitle") }}
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" class="align-self-center">
        <v-list>
          <v-list-item
            v-for="transaction in error.abortedTransactions"
            :key="transaction.id"
            :prepend-icon="TransactionToIcon[transaction.transactionType]"
          >
            <template #title>
              {{
                $t(
                  TransactionTypeToLocalizationId[transaction.transactionType],
                ) +
                `&centerdot; ${$d(new Date(transaction.timestamp), "long")}` +
                `&centerdot; ${moneyValueToString(transaction.value)}`
              }}
            </template>
            <template #subtitle>
              <span v-if="transaction.associatedTag">
                {{ transaction.associatedTag }}
              </span>
              <span v-if="transaction.associatedTag && transaction.lectures">
                &centerdot;
              </span>
              <span v-if="transaction.lectures">
                {{
                  transaction.lectures
                    .map((l) => l.displayName)
                    .join("&centerdot;")
                }}
              </span>
            </template>
          </v-list-item>
        </v-list>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" class="align-self-center" :md="6">
        {{ $t("cart.print.abortedErrorDialog.usedPaymentMethodLabel") }}
      </v-col>
      <v-col cols="12" class="align-self-center" :md="6">
        {{ $accounting.paymentByID[error.paymentMethodId] }}
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" class="align-self-center" :md="6">
        {{ $t("cart.print.abortedErrorDialog.undoPaymentMethodLabel") }}
      </v-col>
      <v-col cols="12" class="align-self-center" :md="6">
        <Accounting
          :sync="false"
          :accounting="$accounting.accountingByID[accountingPositionId]"
          hide-accounting-selection
          :payment-method="
            $accounting.paymentObjectByID[error.undoPaymentMethodId]
          "
          select-payment-method
          @update="
            ({ paymentMethod }) => {
              if (paymentMethod) {
                selectedPaymentMethod = paymentMethod.id;
              }
            }
          "
        />
      </v-col>
    </v-row>
    <v-row v-if="job === undefined">
      <v-col v-if="loading" class="align-self-center">
        <v-progress-circular indeterminate />
      </v-col>
    </v-row>
    <v-row v-else>
      <v-col cols="12" class="align-self-center">
        {{
          $t("cart.print.abortedErrorDialog.willCloseInText", {
            seconds: Math.round(remainingTime / 1000),
          })
        }}
        <v-progress-linear :model-value="countdown" :max="duration" />
      </v-col>
    </v-row>
    <v-row>
      <v-col v-if="actionError">
        <v-alert
          type="error"
          :title="
            $t('cart.print.abortedErrorDialog.actionErrorTitle', {
              error: error.errorCode,
            })
          "
        >
          {{ error.msg ?? "" }}
        </v-alert>
        {{ $t("cart.print.abortedErrorDialog.actionErrorDescription") }}
      </v-col>
      <v-col v-else-if="isReverted === true">
        <v-alert
          type="success"
          :title="$t('cart.print.abortedErrorDialog.invoiceRevertedTitle')"
        />
      </v-col>
      <v-col v-else-if="isReverted === false">
        <v-alert
          type="warning"
          :title="$t('cart.print.abortedErrorDialog.invoiceNotRevertedTitle')"
        />
      </v-col>
    </v-row>
  </v-container>
</template>
<script lang="ts" setup>
import {
  type GeneralError,
  type PaymentMethod,
  type TransactionAbortedError,
} from "@/model/generated/graphql";
import { useAccounting } from "@/stores/accounting";
import { moneyValueToString } from "@/utils/DataParsingService";
import {
  TransactionToIcon,
  TransactionTypeToLocalizationId,
} from "@/utils/TransactionType";
import { computed, nextTick, ref } from "vue";
import { useI18n } from "vue-i18n";
import Accounting from "../accounting/Accounting.vue";
import type { ErrorLike } from "@apollo/client";
import {
  useOwnTransactions,
  type StoredTransaction,
} from "@/stores/ownTransactions.js";
import { usePrintJobs } from "@/stores/printJob.js";

const { t: $t } = useI18n();
const $accounting = useAccounting();
const $transactions = useOwnTransactions();
const $printJobs = usePrintJobs();

const props = defineProps<{
  error: Omit<
    TransactionAbortedError,
    "abortedTransactions" | "undoTransactions"
  > & { abortedTransactions: StoredTransaction[] };
  paymentMethodSupplier: (paymentMethod: () => PaymentMethod["id"]) => void;
  onPrimaryAction: (action: () => void) => void;
  onFinish: () => void;
  // dialog slot prop
  dialogConfirmLabel: (label: string) => void;
}>();

const duration = 5000;
const interval = 250;
const countdown = ref(duration);
const remainingTime = ref(duration);
const job = ref();

const startCountdown = () => {
  countdown.value = duration;
  nextTick(() => {
    const startTime = performance.now();
    setInterval(() => {
      remainingTime.value = Math.max(
        duration - (performance.now() - startTime),
        0,
      );
    }, interval);
    job.value = setTimeout(() => props.onFinish(), duration);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        countdown.value = 0;
      });
    });
  });
};

const accountingPositionId = computed(
  () => props.error.abortedTransactions[0].accountingPosition.id,
);
const selectedPaymentMethod = ref<PaymentMethod["id"]>(
  props.error.undoPaymentMethodId,
);
const loading = ref(false);
const actionError = ref<ErrorLike | GeneralError>({} as ErrorLike);
const isReverted = ref(false);

// TODO:remove last part as soon as arlene refunds card correctly
if (
  $accounting.paymentByID[props.error.paymentMethodId]
    .toLowerCase()
    .includes("card")
) {
  props.dialogConfirmLabel(
    $t("cart.print.abortedErrorDialog.closeDialogLabel"),
  );
}

props.paymentMethodSupplier(() => selectedPaymentMethod.value);
props.onPrimaryAction(() => {
  // TODO:remove last part as soon as arlene refunds card correctly
  if (
    actionError.value ||
    $accounting.paymentByID[props.error.paymentMethodId]
      .toLowerCase()
      .includes("card")
  ) {
    props.onFinish();
  } else if (
    selectedPaymentMethod.value &&
    $accounting.paymentObjectByID[selectedPaymentMethod.value].canPayout
  ) {
    loading.value = true;
    // prettier-ignore
    $printJobs
      .revert(props.error.printJobId).result
      .then(({ inoviceReverted, transactions }) => {
        isReverted.value = inoviceReverted;
        $transactions.add(...transactions);
        props.onFinish();
        startCountdown();
      })
      .catch((error: GeneralError) => {
        actionError.value = error
        props.dialogConfirmLabel($t("cart.print.abortedErrorDialog.closeDialogLabel"))
      })
      .finally(() => {
        loading.value = false;
      });
  }
});
</script>
<style scoped>
:deep(.v-progress-linear__determinate) {
  transition: width 5s linear !important;
}
</style>
