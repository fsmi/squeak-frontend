<template>
  <v-menu>
    <template #activator="{ props }">
      <v-chip
        :prepend-icon="transactionToIcon[transaction.transactionType]"
        link
        :color="transaction.undone ? 'error' : 'success'"
        v-bind="props"
      >
        {{ moneyValueToString(transaction.value) }}
      </v-chip>
    </template>
    <v-card>
      <v-card-title
        >{{ $t(TransactionTypeToLocalizationId[transaction.transactionType]) }}
      </v-card-title>
      <v-list>
        <v-list-item
          :title="$t('transactions.chip.valueLabel')"
          :subtitle="moneyValueToString(transaction.value)"
        />
        <v-list-item
          v-if="transaction.associatedTag"
          :title="$t('transactions.chip.tagLabel')"
          :subtitle="transaction.associatedTag"
        />
        <v-list-item
          :title="$t('transactions.chip.timestampLabel')"
          :subtitle="transaction.timestamp"
        />
        <v-list-item
          v-if="transaction.lectures"
          :title="$t('transactions.chip.lecturesLabel')"
          :subtitle="getCombinedNameString(transaction.lectures)"
        />
      </v-list>
      <v-card-actions v-if="!transaction.undone">
        <v-btn @click="$transactions.undoTransaction(transaction.id)">
          {{ $t("transactions.chip.undoButtonLabel") }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-menu>
</template>

<script setup lang="ts">
import {
  mdiAccountCash,
  mdiCashPlus,
  mdiCashRefund,
  mdiPiggyBank,
  mdiPrinter,
  mdiPrinterPosWrench,
} from "@mdi/js";
import { TransactionType } from "~/model/generated/graphql";
import { StoredTransaction } from "~/plugins/transactions.client";
import {
  getCombinedNameString,
  moneyValueToString,
} from "~/utils/DataParsingService";
import { TransactionTypeToLocalizationId } from "~/utils/TransactionType";

const transactionToIcon: { [key in TransactionType]: string } = {
  [TransactionType.AccountingCorrection]: mdiPrinterPosWrench,
  [TransactionType.DepositReturned]: mdiCashRefund,
  [TransactionType.DepositTaken]: mdiAccountCash,
  [TransactionType.Donation]: mdiPiggyBank,
  [TransactionType.ExamPrinted]: mdiPrinter,
  [TransactionType.Reward]: mdiCashPlus,
};

defineProps({
  transaction: { type: Object as () => StoredTransaction, required: true },
});
</script>
