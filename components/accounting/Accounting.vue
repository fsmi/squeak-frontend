<template>
  <ClientOnly>
    <div>
      <v-combobox
        v-if="!loading"
        label="Kasse"
        variant="outlined"
        :items="accountings"
        :item-title="displayAccountingPrinterPosition"
        :model-value="selectedAccountingPosition"
        return-object
        @update:model-value="savePosition"
      />
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
  import { graphql } from '~/model/generated';
  import { AccountingPosition } from '~/model/generated/graphql';

  const { $useAccounting } = useNuxtApp();
  interface AccountingPrinterPosition {
    printer: string,
    accounting: AccountingPosition,
  };
  const displayAccountingPrinterPosition = (position: AccountingPrinterPosition) => {
    if (!!position.accounting) {
      return `${position.accounting.name} (${position.printer})`
    } else {
      return undefined
    }
  }

  const PrinterAccountingQuery = graphql(`
    query printersAndAccoutingPositions {
      config {
        printers {
          id
          name
          accountingPositions {
            id
            name
          }
        }
      }
    }
  `);
  const { result, loading } = useQuery(PrinterAccountingQuery);
  const printers = computed(() => 
    result.value ? result.value.config.printers : []
  );
  const accountings = computed<AccountingPrinterPosition[]>(() => 
    printers.value.flatMap(printer =>
      printer.accountingPositions.map(accounting => { 
          return {
            printer: printer.name,
            accounting
          }
        }
      )  
    )
  );
  const selectedAccountingPosition = computed<AccountingPrinterPosition | undefined>(
    () => {
    return accountings.value.find(acc => {
      let b = acc.accounting.id == $useAccounting.getAccountingPosition();
      return b
    })
  })
  const savePosition = (position: AccountingPrinterPosition) => {
    $useAccounting.setPrinter(position.printer),
    $useAccounting.setAccountingPosition(position.accounting.id)
  }
</script>