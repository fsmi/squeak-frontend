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
          <paginated-list
            v-model="data"
            mobile-pagination
            :items-per-page-label="'transactions.itemsPerPageLabel'"
          >
            <template #loading>
              <v-skeleton-loader
                v-for="i in 5"
                :key="i"
                type="list-item-two-line"
              />
            </template>
            <template #no-data>
              <v-list-item :title="$t('transactions.noTransactionAvailable')" />
            </template>
            <template #item="{ item: transaction }">
              <v-list-item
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
                <template #append>
                  <v-list-item-action>
                    <v-btn
                      v-tooltip="$t('transactions.undoTooltip')"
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
            </template>
          </paginated-list>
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
import {
  initialAmount,
  initialFilter,
  useOwnTransactions,
  type OwnTransactionQueryResult,
} from "@/stores/ownTransactions";
import AccountingCorrection from "@/components/accounting/AccountingCorrection.vue";
import { useAuth } from "@/stores/auth";
import { storeToRefs } from "pinia";
import { usePaginatedData } from "@/utils/PaginatedData";
import PaginatedList from "@/composable/PaginatedList.vue";

const $auth = useAuth();
const $transactions = useOwnTransactions();

const data = usePaginatedData(
  {
    isLoading: storeToRefs($transactions).isQuerying,
    onFetchListener: (listener) =>
      ($transactions.onFetchListener = (result) =>
        listener(result, result.ownTransactions.cursor)),
    refetch: (filters, itemsPerPage, cursor) => {
      $transactions.refetch({
        filters: [],
        count: itemsPerPage,
        next: cursor !== undefined,
      });
    },
    extractData: (_data: OwnTransactionQueryResult) =>
      _data.ownTransactions.results,
    extractTotal: (_data: OwnTransactionQueryResult) =>
      _data.ownTransactions.totalAvailable,
  },
  initialAmount.value,
  initialFilter,
  { TAG: "OwnTransactionOverview" },
);
// always reset the paginated list ff there is a new local entry added
$transactions.onNewLocalTransaction = () => {
  data.reloadData();
};

const transactionToIcon: { [key in TransactionType]: string } = {
  [TransactionType.AccountingCorrection]: mdiPrinterPosWrench,
  [TransactionType.DepositReturned]: mdiCashRefund,
  [TransactionType.DepositTaken]: mdiAccountCash,
  [TransactionType.Donation]: mdiPiggyBank,
  [TransactionType.ExamPrinted]: mdiPrinter,
  [TransactionType.Reward]: mdiCashPlus,
};
</script>
