<template>
  <ClientOnly>
    <div>

    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
  import { graphql } from '~/model/generated';

  const PrinterAccountingQuery = graphql(`
    query {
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
</script>