<template>
  Document selection: {{ docSelection.get() }}
  Deposit selection: {{ depositSelection }}
</template>

<script setup lang="ts">
import {
  useDocumentSelection,
  useDepositSelection,
} from "~/services/globalStateService";

const docSelection = useDocumentSelection();
const depositSelection = useDepositSelection();
</script>
