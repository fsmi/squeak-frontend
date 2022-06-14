<template>
  <Documentfilter @inputTags="tagIds = $event"/>
  <Documenttable :tagIds="tagIds"/>
</template>

<script setup lang="ts">

const tagIds = ref([])
</script>