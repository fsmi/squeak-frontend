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
      <v-col
        v-if="loading || revertMutation.loading.value"
        class="align-self-center"
      >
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
    </v-row>
  </v-container>
</template>
<script lang="ts" setup>
import type {
  GeneralError,
  PaymentMethod,
  PreparedUndoTransaction,
} from "@/model/generated/graphql";
import { useAccounting } from "@/stores/accounting";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import Accounting from "../accounting/Accounting.vue";
import {
  useOwnTransactions,
  type StoredTransaction,
  type UndoTransactionErrors,
} from "@/stores/ownTransactions.js";
import { useMutation, useQuery } from "@vue/apollo-composable/compat";
import { graphql } from "@/model/generated/gql.js";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper.js";
import type { ErrorLike } from "@apollo/client";
import { nextTick } from "vue";
import { useToasts } from "@/stores/toasts.js";
import { TransactionTypeToLocalizationId } from "@/utils/TransactionType.js";

const { t: $t } = useI18n();
const $accounting = useAccounting();
const $transaction = useOwnTransactions();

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
}>();

const actionError = ref<ErrorLike | GeneralError>();

props.onPrimaryAction(() => {
  if (
    props.error.__typename === "PaymentMethodNegativePriceError" &&
    selectedPaymentMethod.value &&
    $accounting.paymentObjectByID[selectedPaymentMethod.value].canPayout
  ) {
    loading.value = true;
    $transaction
      .undo(props.transactionId, selectedPaymentMethod.value)
      .then(() => props.onFinish())
      .catch((error: GeneralError) => (actionError.value = error))
      .finally(() => {
        loading.value = false;
        startCountdown();
      });
  } else if (props.error.__typename === "RevertInvoicePrintJobError") {
    revertMutation.mutate({ printJobId: props.error.printJobId });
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
      .catch((error: GeneralError) => (actionError.value = error))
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

const puts = ref<
  Pick<
    PreparedUndoTransaction,
    | "id"
    | "value"
    | "transactionType"
    | "paymentMethodId"
    | "accountingPositionId"
  >[]
>([]);

const revertMutation = useMutation(
  graphql(`
    mutation RevertPrintJob($printJobId: PrintJobId!) {
      revertPrintJob(printJobId: $printJobId) {
        ... on FinalizePrintJobTransactions {
          invoiceReverted
          transactions {
            id
            value
            netValue
            taxes
            associatedTag
            transactionType
            timestamp
            username
            isUndone
            isStorno
            lectures {
              displayName
            }
            accountingPosition {
              id
              name
            }
          }
        }
        ... on InvalidIdError {
          errorCode
          msg
          dataKind
          invalidId
        }
        ... on PaymentMethodNegativePriceError {
          errorCode
          msg
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `),
);

useMutationResult(revertMutation, (result) => {
  const resultData = result.revertPrintJob;
  if (props.error.__typename !== "RevertInvoicePrintJobError") {
    // should never happen
    return;
  }

  if (resultData.__typename === "FinalizePrintJobTransactions") {
    info(
      "RevertTransaction",
      `reverted print job ${props.error.printJobId} (cause of transaction ${props.transactionId})`,
    );
    useToasts().success($t("transactions.invoiceRevertedToastMessage"));
    startCountdown();
  } else {
    const err = resultData as GeneralError;
    error(
      "RevertTransaction",
      `could not revert print job ${props.error.printJobId} (cause of transaction ${props.transactionId})`,
    );
    debug("RevertTransaction", `result`, { result });
    useToasts().error(err.errorCode + " - " + err.msg);
  }
});

if (props.error.__typename === "RevertInvoicePrintJobError") {
  const queryPrintJobPUTs = useQuery(
    graphql(`
      query PreparedUndoTransactionsOfPrintJob($printJobId: PrintJobId!) {
        preparedUndoTransactionsOfPrintJob(printJobId: $printJobId) {
          id
          value
          transactionType
          paymentMethodId
          accountingPositionId
        }
      }
    `),
    { printJobId: props.error.printJobId },
  );
  useQueryResult(queryPrintJobPUTs, (data) => {
    puts.value = [...data.preparedUndoTransactionsOfPrintJob];
  });
}
</script>
<style scoped>
:deep(.v-progress-linear__determinate) {
  transition: width 5s linear !important;
}
</style>
