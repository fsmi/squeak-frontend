<template>
  <ClientOnly>
    <v-combobox
      v-if="!loading"
      :label="$t(`accounting.title`)"
      variant="outlined"
      :items="accountings"
      :item-title="displayAccountingPrinterPosition"
      :model-value="selectedAccountingPosition"
      return-object
      @update:model-value="savePosition"
    />
  </ClientOnly>
</template>

<script setup lang="ts">
import { graphql } from "~/model/generated";
import type { AccountingPosition, Printer } from "~/model/generated/graphql";

const { $useAccounting } = useNuxtApp();
interface AccountingPrinterPosition {
  printer: Pick<Printer, "id" | "name">;
  accounting: AccountingPosition;
}
const displayAccountingPrinterPosition = (
  position: AccountingPrinterPosition,
) => {
  if (!!position.accounting) {
    return `${position.accounting.name} (${position.printer.name})`;
  } else {
    return undefined;
  }
};

const PrinterAccountingQuery = graphql(`
  query printersAndAccoutingPositions {
    config {
      printers {
        id
        name
        accountingPositions {
          id
          name
          billingPoints {
            id
            timestamp
          }
        }
      }
    }
  }
`);
const { result, loading } = useQuery(PrinterAccountingQuery);
const printers = computed(() =>
  result.value ? result.value.config.printers : [],
);
const accountings = computed<AccountingPrinterPosition[]>(() =>
  printers.value.flatMap((printer) =>
    printer.accountingPositions.map((accounting) => {
      return {
        printer: printer,
        accounting,
      };
    }),
  ),
);
const selectedAccountingPosition = computed<
  AccountingPrinterPosition | undefined
>(() => {
  return accountings.value.find(
    (acc) => acc.accounting.id === $useAccounting.getAccountingPosition(),
  );
});
const savePosition = (position: AccountingPrinterPosition) => {
  $useAccounting.setPrinter(position.printer.id),
    $useAccounting.setAccountingPosition(position.accounting.id);
};
</script>
