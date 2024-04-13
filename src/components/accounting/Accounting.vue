<template>
  <v-combobox
    v-bind="$attrs"
    v-model="model"
    :label="$t(`accounting.title`)"
    variant="outlined"
    :items="$accounting.accountingPrinterMappings"
    :item-title="displayAccountingPrinterPosition"
    return-object
    @update:model-value="
      {
        if (sync) {
          $accounting.selected = $event;
        }
        emit('update', $event);
        model = $event;
        console.log(
          'acc',
          $event,
          model,
          $accounting.selected,
          JSON.stringify($accounting.selected),
        );
      }
    "
  />
</template>

<script setup lang="ts">
import {
  useAccounting,
  type AccountingPrinterPosition,
} from "@/stores/accounting";
import { ref } from "vue";

const $accounting = useAccounting();

const displayAccountingPrinterPosition = (
  position: AccountingPrinterPosition,
) => {
  if (!!position.accounting) {
    return `${position.accounting.name} (${position.printer.name})`;
  } else {
    return undefined;
  }
};

const props = defineProps<{
  sync?: boolean;
  accounting?: AccountingPrinterPosition;
}>();

const model = ref<AccountingPrinterPosition | undefined>(props.accounting);
if (props.sync) {
  model.value = $accounting.selected;
}

const emit = defineEmits<{
  (e: "update", acc: AccountingPrinterPosition): void;
}>();
</script>
