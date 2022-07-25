<template>Current selection: {{ docSelection }}</template>

<script setup lang="ts">
import { useDocumentSelection } from "~/services/globalStateService";

const docSelection = useDocumentSelection();
</script>
