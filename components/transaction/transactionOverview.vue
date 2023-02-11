<template>
  <TransactionChip
    v-for="transaction in transactions"
    :key="transaction.id"
    :transaction="transaction"
  />
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";
import TransactionChip from "~/components/transaction/transactionChip.vue";

//TODO use directly in template and move ClientOnly Tag from app.vue into this file
const transactions = useNuxtApp().$transactions.getValue;
</script>
