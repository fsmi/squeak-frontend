<template>
  <DocumentFilter @filterOptions="filterData = $event" />
  <DocumentTable :filterData="filterData" />
</template>

<script setup lang="ts">
//default FilterOptions
const filterData = ref([]);
</script>
