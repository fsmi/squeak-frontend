<template>
    <v-expansion-panels>
      <v-expansion-panel>
        <v-expansion-panel-title
          class="font-weight-bold d-flex justify-space-between"
          style="font-size: 1.25em"
        >
          {{ $t("transactions.label") }}
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <v-list>
            <v-list-item
              v-for="transaction in $transactions.transactions"
              :key="transaction.id"
              :prepend-icon="transactionToIcon[transaction.transactionType]"
              :disabled="transaction.undone"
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
                    @click="$transactions.undo(transaction.id)"
                  />
                </v-list-item-action>
              </template>
            </v-list-item>
          </v-list>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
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
import { TransactionType } from "@/model/generated/graphql";
import { TransactionTypeToLocalizationId } from "@/utils/TransactionType";
import { moneyValueToString } from "@/utils/DataParsingService";
import { useTransactions } from "@/stores";

const $transactions = useTransactions();

const transactionToIcon: { [key in TransactionType]: string } = {
  [TransactionType.AccountingCorrection]: mdiPrinterPosWrench,
  [TransactionType.DepositReturned]: mdiCashRefund,
  [TransactionType.DepositTaken]: mdiAccountCash,
  [TransactionType.Donation]: mdiPiggyBank,
  [TransactionType.ExamPrinted]: mdiPrinter,
  [TransactionType.Reward]: mdiCashPlus,
};
</script>
