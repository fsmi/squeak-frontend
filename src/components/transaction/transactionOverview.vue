<template>
  <v-card elevation="5" class="pa-1 rounded-lg">
    <v-expansion-panels elevation="0">
      <v-expansion-panel>
        <v-expansion-panel-title
          class="font-weight-bold d-flex justify-space-between text-h5"
          style="font-size: large"
        >
          {{ $t("transactions.label") }}
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <v-list v-if="$transactions.data.length == 0">
            <v-list-item :title="$t('transactions.noTransactionAvailable')" />
          </v-list>
          <v-list v-else>
            <v-list-item
              v-for="transaction in $transactions.data"
              :key="transaction.id"
              :prepend-icon="transactionToIcon[transaction.transactionType]"
              :disabled="transaction.isUndone"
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
              <template #append>
                <v-list-item-action>
                  <v-btn
                    variant="flat"
                    :icon="mdiRestore"
                    :disabled="
                      !$auth[Permission.UndoTransactions] ||
                      transaction.isUndone
                    "
                    @click="$transactions.undo(transaction.id)"
                  />
                </v-list-item-action>
              </template>
            </v-list-item>
          </v-list>
          <AccountingCorrection />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-card>
</template>

<script setup lang="ts">
import {
  mdiAccountCash,
  mdiCashPlus,
  mdiCashRefund,
  mdiPiggyBank,
  mdiPrinter,
  mdiPrinterPosWrench,
  mdiRestore,
} from "@mdi/js";
import { Permission, TransactionType } from "@/model/generated/graphql";
import { TransactionTypeToLocalizationId } from "@/utils/TransactionType";
import { moneyValueToString } from "@/utils/DataParsingService";
import { useOwnTransactions } from "@/stores/ownTransactions";
import AccountingCorrection from "@/components/accounting/AccountingCorrection.vue";
import { useAuth } from "@/stores/auth";

const $auth = useAuth();
const $transactions = useOwnTransactions();

const transactionToIcon: { [key in TransactionType]: string } = {
  [TransactionType.AccountingCorrection]: mdiPrinterPosWrench,
  [TransactionType.DepositReturned]: mdiCashRefund,
  [TransactionType.DepositTaken]: mdiAccountCash,
  [TransactionType.Donation]: mdiPiggyBank,
  [TransactionType.ExamPrinted]: mdiPrinter,
  [TransactionType.Reward]: mdiCashPlus,
};
</script>
