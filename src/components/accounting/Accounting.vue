<template>
  <v-select
    v-if="hideAccountingSelection !== true"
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
  <v-alert
    v-if="
      !!selectedAccountingPosition &&
      !!$accounting.defaultAccountingPosition &&
      selectedAccountingPosition.id !==
        $accounting.defaultAccountingPosition?.id
    "
    variant="tonal"
    type="warning"
    :text="
      $t('accounting.defaultAccountingPositionMismatchWarning', {
        defaultAccountingPosition: $accounting.defaultAccountingPosition?.name,
      })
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
        color="inverse-primary"
        item-title="name"
        @update:model-value="
          ($event) => {
            if (sync) {
              $accounting.selected.paymentMethod =
                $accounting.paymentObjectByID[$event!];
            }
            selectedPaymentMethod = $event!;
            update();
          }
        "
      >
        <v-btn
          v-for="method in $accounting.paymentMethods"
          :key="method.id"
          :value="method.id"
          :text="method.name"
          :variant="selectedPaymentMethod === method.id ? 'flat' : 'tonal'"
        />
      </v-btn-toggle>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type {
  AccountingPosition,
  PaymentMethod,
  Printer,
} from "@/model/generated/graphql";
import { useAccounting } from "@/stores/accounting";
import { ref, watchEffect } from "vue";

const $accounting = useAccounting();

const props = defineProps<{
  sync?: boolean;
  forceSelection?: boolean;
  accounting?: Pick<AccountingPosition, "id" | "name">;
  paymentMethod?: PaymentMethod;
  printer?: Printer;
  selectPrinter?: boolean;
  selectPaymentMethod?: boolean;
  hideAccountingSelection?: boolean;
}>();

const selectedPaymentMethod = ref();
const selectedAccountingPosition =
  ref<Pick<AccountingPosition, "id" | "name">>();
// props.accounting ? null : $accounting.selected.accounting,
const selectedPrinter = ref();

watchEffect(() => {
  if (!props.forceSelection) {
    selectedAccountingPosition.value = props.accounting;
    selectedPaymentMethod.value = props.paymentMethod?.id;
    selectedPrinter.value = props.printer;
    if (props.sync) {
      selectedAccountingPosition.value =
        selectedAccountingPosition.value ?? $accounting.selected.accounting;
      selectedPaymentMethod.value =
        selectedPaymentMethod.value ?? $accounting.selected.paymentMethod?.id;
      selectedPrinter.value =
        selectedPrinter.value ?? $accounting.selected.printer;
    }
  }
  if (props.sync) {
    $accounting.selected.accounting = selectedAccountingPosition.value;
    $accounting.selected.paymentMethod =
      $accounting.paymentObjectByID[selectedPaymentMethod.value];
    $accounting.selected.printer = selectedPrinter.value;
  }
});

watchEffect(() => {
  if (
    !!selectedAccountingPosition.value &&
    $accounting.compatiblePrinters(selectedAccountingPosition.value!.id)
      .length === 1
  ) {
    selectedPrinter.value = $accounting.compatiblePrinters(
      selectedAccountingPosition.value!.id,
    )[0];
  } else {
    selectedPrinter.value = $accounting.selected.printer;
  }
  if (props.sync) {
    $accounting.selected.printer = selectedPrinter.value;
  }
});

const emit = defineEmits<{
  (e: "update", data: typeof $accounting.selected): void;
}>();

const update = () => {
  emit("update", {
    accounting: selectedAccountingPosition.value ?? undefined,
    paymentMethod: $accounting.paymentObjectByID[selectedPaymentMethod.value!],
    printer: selectedPrinter.value,
  });
};
</script>
