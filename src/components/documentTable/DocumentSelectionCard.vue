<template>
  <DocumentFilterSettings class="mb-2" @filter-options="filterData = $event" />
  <DocumentListMobile v-if="mobile" :filter-data="filterData" />
  <DocumentTable v-else :filter-data="filterData" />
</template>

<script lang="ts" setup>
import { useDisplay } from "vuetify";
import DocumentFilterSettings from "@/components/documentFilterSettings/DocumentFilterSettings.vue";
import DocumentListMobile from "@/components/documentTable/DocumentListMobile.vue";
import DocumentTable from "@/components/documentTable/DocumentTable.vue";
import type { DocumentFilter } from "@/model/generated/graphql";
import { ref } from "vue";

const { mobile } = useDisplay();
// default FilterOptions
const filterData = ref<DocumentFilter[]>([{ public: true }]);
</script>
