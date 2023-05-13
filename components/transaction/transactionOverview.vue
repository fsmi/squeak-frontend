<template>
  <ClientOnly>
    <div class="d-flex flex-wrap" style="gap: 4px">
      <TransactionChip
        v-for="transaction in $transactions.getValue.value"
        :key="transaction.id"
        :transaction="transaction"
      />
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
import TransactionChip from "~/components/transaction/transactionChip.vue";
</script>
