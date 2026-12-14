<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        {{ $t("cart.print.abortedErrorDialog.title") }}
      </v-col>
      <v-col>
        <v-alert
          type="error"
          :title="
            $t('cart.print.abortedErrorDialog.errorTitle', {
              code: error.errorCode,
            })
          "
        >
          {{ error.errorMessage ?? "" }}
        </v-alert>
        <v-container>
          <v-row>
            <v-col cols="12" :md="6">
              {{ $t("cart.print.abortedErrorDialog.transactionsMadeTitle") }}
            </v-col>

            <v-col cols="12" :md="6">
              {{
                $t(
                  "cart.print.abortedErrorDialog.preparedUndoTransactionsTitle",
                )
              }}
            </v-col>
            <v-col cols="12" :md="6">
              <v-list>
                <v-list-item
                  v-for="transaction in error.abortedTransactions"
                  :key="transaction.id"
                  :prepend-icon="TransactionToIcon[transaction.transactionType]"
                >
                  <template #title>
                    {{
                      $t(
                        TransactionTypeToLocalizationId[
                          transaction.transactionType
                        ],
                      ) +
                      `&centerdot; ${$d(new Date(transaction.timestamp), "long")}` +
                      `&centerdot; ${moneyValueToString(transaction.value)}`
                    }}
                  </template>
                  <template #subtitle>
                    <span v-if="transaction.associatedTag">
                      {{ transaction.associatedTag }}
                    </span>
                    <span
                      v-if="transaction.associatedTag && transaction.lectures"
                    >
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
            <v-col cols="12" :md="6">
              <v-list>
                <v-list-item
                  v-for="transaction in error.undoTransactions"
                  :key="transaction.id"
                  :prepend-icon="TransactionToIcon[transaction.transactionType]"
                >
                  <template #title>
                    {{
                      $t(
                        TransactionTypeToLocalizationId[
                          transaction.transactionType
                        ],
                      ) + `&centerdot; ${moneyValueToString(transaction.value)}`
                    }}
                  </template>
                </v-list-item>
              </v-list>
            </v-col>
            <v-col cols="12" :md="6">
              {{ $t("cart.print.abortedErrorDialog.usedPaymentMethodLabel") }}
            </v-col>
            <v-col cols="12" :md="6">
              {{ $accounting.paymentByID[error.paymentMethodId] }}
            </v-col>

            <v-col cols="12" :md="6">
              {{ $t("cart.print.abortedErrorDialog.undoPaymentMethodLabel") }}
            </v-col>
            <v-col cols="12" :md="6">
              <Accounting
                :sync="false"
                :accounting="$accounting.accountingByID[accountingPositionId]"
                hide-accounting-selection
                :payment-method="
                  $accounting.paymentObjectByID[error.undoPaymentMethodId]
                "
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
        </v-container>
      </v-col>
    </v-row>
  </v-container>
</template>
<script lang="ts" setup>
import type {
  PaymentMethod,
  TransactionAbortedError,
} from "@/model/generated/graphql";
import { useAccounting } from "@/stores/accounting";
import { moneyValueToString } from "@/utils/DataParsingService";
import {
  TransactionToIcon,
  TransactionTypeToLocalizationId,
} from "@/utils/TransactionType";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import Accounting from "../accounting/Accounting.vue";

const { t: $t } = useI18n();
const $accounting = useAccounting();

const props = defineProps<{
  error: TransactionAbortedError;
  paymentMethodSupplier: (paymentMethod: () => PaymentMethod["id"]) => void;
}>();

const accountingPositionId = computed(
  () => props.error.abortedTransactions[0].accountingPosition.id,
);
const selectedPaymentMethod = ref<PaymentMethod["id"]>(
  props.error.undoPaymentMethodId,
);

props.paymentMethodSupplier(() => selectedPaymentMethod.value);
</script>
<style scoped>
:deep(.v-progress-linear__determinate) {
  transition: width 5s linear !important;
}
</style>
