<template>
  Document selection: {{ docSelection.get().value.documents }} Deposit
  selection: {{ docSelection.get().value.deposits }}
</template>

<script setup lang="ts">
const docSelection = useCart();
</script>
