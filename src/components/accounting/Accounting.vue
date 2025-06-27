<template>
  <v-select
    v-model="selectedAccountingPosition"
    :items="$accounting.accounting"
    :label="$t('accounting.selection.accountingLabel')"
    item-title="name"
    return-object
    @update:model-value="
      ($event) => {
        if (sync) {
          $accounting.selected.accounting = $event;
        }
        selectedAccountingPosition = $event;
        update();
      }
    "
  />
  <v-combobox
    v-if="
      selectPrinter &&
      selectedAccountingPosition &&
      $accounting.compatiblePrinters(selectedAccountingPosition.id).length > 1
    "
    v-model="selectedPrinter"
    :items="$accounting.printers.map(({ id, name }) => ({ id, name }))"
    :label="$t('accounting.selection.printerLabel')"
    item-title="name"
    return-object
    @update:model-value="
      ($event) => {
        if (sync) {
          $accounting.selected.printer = $event;
        }
        selectedPrinter = $event;
      }
    "
  />
  <v-card v-if="selectPaymentMethod" elevation="0" class="ma-0 pa-0">
    <v-card-title class="text-subtitle-2">
      {{ $t("accounting.selection.paymentMethodLabel") }}
    </v-card-title>
    <v-card-text class="ma-0 pa-0">
      <v-btn-toggle
        v-model="selectedPaymentMethod"
        mandatory
        variant="tonal"
        color="primary"
        item-title="name"
        return-object
        @update:model-value="
          ($event) => {
            if (sync) {
              $accounting.selected.paymentMethod = $event!;
            }
            selectedPaymentMethod = $event!;
          }
        "
      >
        <v-btn
          v-for="paymentMethod in $accounting.paymentMethods"
          :key="paymentMethod.id"
          :value="paymentMethod.id"
          :text="paymentMethod.name"
        />
      </v-btn-toggle>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type {
  AccountingPosition,
  PaymentMethod,
} from "@/model/generated/graphql";
import {
  useAccounting,
  type AccountingPrinterPosition,
} from "@/stores/accounting";
import { ref, watchEffect } from "vue";

const $accounting = useAccounting();

const props = defineProps<{
  sync?: boolean;
  accounting?: AccountingPosition | null;
  selectPrinter?: boolean;
  selectPaymentMethod?: boolean;
}>();

const selectedPaymentMethod = ref($accounting.defaultPaymentMethod);
const selectedAccountingPosition = ref(
  props.accounting === null ? null : $accounting.selected.accounting,
);
const selectedPrinter = ref($accounting.selected.printer);

if (!props.sync) {
  watchEffect(() => {
    selectedPaymentMethod.value = $accounting.defaultPaymentMethod;
  });
} else {
  watchEffect(() => {
    selectedPaymentMethod.value =
      $accounting.selected.paymentMethod ?? $accounting.defaultPaymentMethod;
    if (selectedAccountingPosition.value !== null) {
      selectedAccountingPosition.value = $accounting.selected.accounting;
    }
    selectedPrinter.value = $accounting.selected.printer;
  });
}

const emit = defineEmits<{
  (e: "update", data: typeof $accounting.selected): void;
}>();

const update = () => {
  emit("update", {
    accounting: selectedAccountingPosition.value ?? undefined,
    paymentMethod: selectedPaymentMethod.value,
    printer: selectedPrinter.value,
  });
};
</script>
