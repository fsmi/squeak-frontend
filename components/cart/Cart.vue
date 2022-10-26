<template>
  Document selection: {{ docSelection.get().value.documents }} Deposit
  selection: {{ docSelection.get().value.deposits }}
</template>

<script setup lang="ts">
import { useCart } from "~/services/globalStateService";

const docSelection = useCart();
</script>
