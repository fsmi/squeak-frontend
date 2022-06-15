<template>
  <Documentfilter @filterOptions="filterData = $event"/>
  <Documenttable :filterData="filterData"/>
</template>

<script setup lang="ts">
//default FilterOptions
const filterData = ref([])
</script>