<template>
  <v-card :elevation="mobile ? '0' : '5'" class="pa-5 mx-0 mx-md-2 rounded-lg">
    <DocumentFilterSettings @filter-options="filterData = $event" />
    <DocumentListMobile v-if="mobile" :filter-data="filterData" />
    <DocumentTable v-else :filter-data="filterData" />
  </v-card>
</template>
<script lang="ts" setup>
import { useDisplay } from "vuetify";
import { DocumentFilter } from "~/model/generated/graphql";

const { mobile } = useDisplay();
// default FilterOptions
const filterData = useState<DocumentFilter[]>(() => [{ public: true }]);
</script>
