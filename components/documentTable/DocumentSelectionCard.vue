<template>
  <DocumentFilterSettings @filter-options="filterData = $event" />
  <DocumentListMobile v-if="mobile" :filter-data="filterData" />
  <DocumentTable v-else :filter-data="filterData" />
</template>

<script lang="ts" setup>
import { useDisplay } from "vuetify";
import DocumentFilterSettings from "~/components/documentFilterSettings/DocumentFilterSettings";
import DocumentListMobile from "~/components/documentTable/DocumentListMobile";
import DocumentTable from "~/components/documentTable/DocumentTable";
import { DocumentFilter } from "~/model/generated/graphql";

const { mobile } = useDisplay();
// default FilterOptions
const filterData = useState<DocumentFilter[]>(() => [{ public: true }]);
</script>
