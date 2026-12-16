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
                :prepend-icon="TransactionToIcon[transaction.transactionType]"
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
                  <v-chip density="compact" size="small">
                    {{ transaction.paymentMethod.name }}
                  </v-chip>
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
                      @click="() => handleTransactionUndo(transaction.id)"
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
import { mdiRestore } from "@mdi/js";
import {
  Permission,
  type PaymentMethod,
  type Transaction,
} from "@/model/generated/graphql";
import {
  TransactionToIcon,
  TransactionTypeToLocalizationId,
} from "@/utils/TransactionType";
import { moneyValueToString } from "@/utils/DataParsingService";
import {
  initialAmount,
  initialFilter,
  useOwnTransactions,
  type OwnTransactionQueryResult,
  type UndoTransactionErrors,
} from "@/stores/ownTransactions";
import AccountingCorrection from "@/components/accounting/AccountingCorrection.vue";
import { useAuth } from "@/stores/auth";
import { storeToRefs } from "pinia";
import { usePaginatedData } from "@/utils/PaginatedData";
import PaginatedList from "@/composable/PaginatedList.vue";
import { useDialog } from "@/stores/dialog.js";
import { useI18n } from "vue-i18n";
import { computed, defineAsyncComponent, ref } from "vue";
import { useAccounting } from "@/stores/accounting";

const { t: $t } = useI18n();
const $auth = useAuth();
const $accounting = useAccounting();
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

function handleTransactionUndo(id: Transaction["id"]) {
  $transactions.undo(id).catch((error: UndoTransactionErrors) => {
    // nothing we can do on general or network errors; toast is already shown
    if (!("__typename" in error) || error.__typename === "GeneralError") {
      return;
    }
    const paymentMethodSupplier = ref<() => PaymentMethod["id"]>();
    const primaryAction = ref(() => {});
    const secondaryAction = ref(() => {});
    const closeAction = ref(() => {});

    const primaryLabel = computed(() => {
      if (error.__typename === "PaymentMethodNegativePriceError") {
        return $t(
          "transactions.undoTransactionDialog.payoutOtherPaymentMethod",
        );
      } else {
        return $t(
          "transactions.undoTransactionDialog.revertOrUndoUsingPaymentMethod",
        );
      }
    });

    closeAction.value = useDialog().show({
      title: $t("transactions.undoTransactionDialog.title"),
      width: { max: "800px" },
      callbackFn: () => primaryAction.value(),
      confirmLabel: primaryLabel.value,
      confirmEnabled: () => {
        if (!paymentMethodSupplier.value) {
          return false;
        }
        const paymentMethodId = paymentMethodSupplier.value!();
        if (!paymentMethodId) {
          return false;
        }
        return $accounting.paymentObjectByID[paymentMethodId].canPayout;
      },
      secondaryLabel: () => {
        if (error.__typename === "RevertInvoicePrintJobError") {
          return $t("transactions.undoTransactionDialog.forceUndoLabel");
        } else {
          return undefined;
        }
      },
      secondaryEnabled: () => {
        if (!paymentMethodSupplier.value) {
          return false;
        }
        // TODO: Remove this as soon as arlene correctly refunds card
        if (
          $transactions.byId[id].paymentMethod.name
            .toLowerCase()
            .includes("card")
        ) {
          return false;
        }
        const paymentMethodId = paymentMethodSupplier.value!();
        if (!paymentMethodId) {
          return false;
        }
        return $accounting.paymentObjectByID[paymentMethodId].canPayout;
      },
      secondaryAction: () => secondaryAction.value(),
      content: {
        component: defineAsyncComponent(
          () =>
            import("@/components/transaction/UndoTransactionErrorDialog.vue"),
        ),
        props: {
          error: error,
          transactionId: id,
          paymentMethodSupplier: (paymentMethod: () => PaymentMethod["id"]) =>
            (paymentMethodSupplier.value = paymentMethod),
          onPrimaryAction: (action: () => void) =>
            (primaryAction.value = action),
          onSecondaryAction: (action: () => void) =>
            (secondaryAction.value = action),
          onFinish: () => closeAction.value(),
        },
      },
    });
  });
}
</script>
