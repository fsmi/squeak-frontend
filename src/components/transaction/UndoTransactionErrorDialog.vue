<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <v-alert
          type="error"
          :title="
            $t('transactions.undoTransactionDialog.errorTitle', {
              error: error.errorCode,
            })
          "
        >
          {{ error.msg ?? "" }}
        </v-alert>
      </v-col>
    </v-row>
    <v-row v-if="error.__typename === 'PaymentMethodNegativePriceError'">
      <v-col cols="12">
        {{ $t("transactions.undoTransactionDialog.paymentNegativePriceTitle") }}
      </v-col>
      <v-col cols="12">
        {{ $t("transactions.undoTransactionDialog.paymentNegativePriceDesc") }}
      </v-col>
    </v-row>
    <v-row v-else-if="error.__typename === 'RevertInvoicePrintJobError'">
      <v-col cols="12">
        {{
          $t("transactions.undoTransactionDialog.revertInvoicePrintJobTitle")
        }}
      </v-col>
      <v-col cols="12">
        {{ $t("transactions.undoTransactionDialog.revertInvoicePrintJobDesc") }}
      </v-col>
    </v-row>
    <v-row v-if="job === undefined">
      <v-col cols="12" :md="4">
        <Accounting
          :sync="false"
          :accounting="$accounting.accountingByID[accountingPositionId]"
          select-payment-method
          hide-accounting-selection
          @update="
            ({ paymentMethod }) => {
              if (paymentMethod) {
                selectedPaymentMethod = paymentMethod.id;
              }
            }
          "
        />
      </v-col>
      <v-col v-if="loading" class="align-self-center">
        <v-progress-circular indeterminate />
      </v-col>
    </v-row>
    <v-row v-else>
      <v-col cols="12">
        {{
          $t("transactions.undoTransactionDialog.willCloseInText", {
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
            $t('transactions.undoTransactionDialog.actionErrorTitle', {
              error: error.errorCode,
            })
          "
        >
          {{ error.msg ?? "" }}
        </v-alert>
        {{ $t("transactions.undoTransactionDialog.actionErrorDescription") }}
      </v-col>
      <v-col v-else-if="isReverted === true">
        <v-alert
          type="success"
          :title="$t('transactions.undoTransactionDialog.invoiceRevertedTitle')"
        />
      </v-col>
      <v-col v-else-if="isReverted === false">
        <v-alert
          type="warning"
          :title="
            $t('transactions.undoTransactionDialog.invoiceNotRevertedTitle')
          "
        />
      </v-col>
    </v-row>
  </v-container>
</template>
<script lang="ts" setup>
import type { GeneralError, PaymentMethod } from "@/model/generated/graphql";
import { useAccounting } from "@/stores/accounting";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import Accounting from "../accounting/Accounting.vue";
import {
  useOwnTransactions,
  type StoredTransaction,
  type UndoTransactionErrors,
} from "@/stores/ownTransactions.js";
import type { ErrorLike } from "@apollo/client";
import { nextTick } from "vue";
import { usePrintJobs } from "@/stores/printJob.js";

const { t: $t } = useI18n();
const $accounting = useAccounting();
const $transaction = useOwnTransactions();
const $printJobs = usePrintJobs();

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

const props = defineProps<{
  error: Extract<UndoTransactionErrors, { __typename?: string }>;
  transactionId: StoredTransaction["id"];
  onPrimaryAction: (action: () => void) => void;
  onSecondaryAction: (action: () => void) => void;
  paymentMethodSupplier: (
    paymentMethod: () => PaymentMethod["id"] | undefined,
  ) => void;
  onFinish: () => void;
  // dialog slot prop
  dialogConfirmLabel: (label: string) => void;
}>();

const actionError = ref<ErrorLike | GeneralError>();
const isReverted = ref();

props.onPrimaryAction(() => {
  if (
    props.error.__typename === "PaymentMethodNegativePriceError" &&
    selectedPaymentMethod.value &&
    $accounting.paymentObjectByID[selectedPaymentMethod.value].canPayout
  ) {
    loading.value = true;
    $transaction
      .undo(props.transactionId, selectedPaymentMethod.value)
      .then(() => {
        props.onFinish();
        startCountdown();
      })
      .catch((error: GeneralError) => {
        actionError.value = error;
        props.dialogConfirmLabel(
          $t("transactions.undoTransactionDialog.closeDialogLabel"),
        );
      })
      .finally(() => {
        loading.value = false;
      });
  } else if (props.error.__typename === "RevertInvoicePrintJobError") {
    loading.value = true;
    // prettier-ignore
    $printJobs
      .revert(props.error.printJobId).result
      .then(({ inoviceReverted, transactions }) => {
        isReverted.value = inoviceReverted;
        $transaction.add(...transactions);
        props.onFinish();
        startCountdown();
      })
      .catch((error: GeneralError) => {
        actionError.value = error
        props.dialogConfirmLabel(
          $t("transactions.undoTransactionDialog.closeDialogLabel"),
        );
      })
      .finally(() => {
        loading.value = false;
      });
  }
});
props.onSecondaryAction(() => {
  if (
    props.error.__typename === "RevertInvoicePrintJobError" &&
    selectedPaymentMethod.value &&
    $accounting.paymentObjectByID[selectedPaymentMethod.value].canPayout
  ) {
    loading.value = true;
    $transaction
      .undo(props.transactionId, selectedPaymentMethod.value, true)
      .then(() => props.onFinish())
      .catch((error: GeneralError) => {
        actionError.value = error;
        props.dialogConfirmLabel(
          $t("transactions.undoTransactionDialog.closeDialogLabel"),
        );
      })
      .finally(() => {
        loading.value = false;
        startCountdown();
      });
  }
});
const loading = ref(false);

const accountingPositionId = computed(
  () => $transaction.byId[props.transactionId].accountingPosition.id,
);
const selectedPaymentMethod = ref<PaymentMethod["id"]>();
props.paymentMethodSupplier(() => selectedPaymentMethod.value);

startCountdown();
</script>
<style scoped>
:deep(.v-progress-linear__determinate) {
  transition: width 5s linear !important;
}
</style>
