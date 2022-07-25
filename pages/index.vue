<template>
  <div>
    <DocumentFilter @filterOptions="filterData = $event" />
    <DocumentTable :filterData="filterData" />
  </div>
  <div><cart></cart></div>
</template>

<script setup lang="ts">
//default FilterOptions
const filterData = ref([]);
</script>
