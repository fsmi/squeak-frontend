<template>
  <DocumentFilterSettings
    :autofocus="autofocus"
    @filter-options="filterData = $event"
    @manual-filtered="manuallyFiltered = $event"
  />
  <template v-if="$auth[Permission.QueryDocuments]">
    <DocumentListMobile
      v-if="mobile"
      :filter-data="filterData"
      :show-lecture-notes="manuallyFiltered"
    />
    <DocumentTable
      v-else
      :filter-data="filterData"
      :show-lecture-notes="manuallyFiltered"
    />
  </template>
</template>

<script lang="ts" setup>
import { useDisplay } from "vuetify";
import DocumentFilterSettings from "@/components/documentFilterSettings/DocumentFilterSettings.vue";
import DocumentListMobile from "@/components/documentTable/DocumentListMobile.vue";
import DocumentTable from "@/components/documentTable/DocumentTable.vue";
import { Permission, type DocumentFilter } from "@/model/generated/graphql";
import { ref } from "vue";
import { useAuth } from "@/stores/auth";
import { storeToRefs } from "pinia";
import { usePreferences } from "@/stores/preferences";

const $auth = useAuth();
const { mobile } = useDisplay();
// default FilterOptions
const filterData = ref<DocumentFilter[]>([{ public: true }]);
const manuallyFiltered = ref(false);
const autofocus =
  storeToRefs(usePreferences())["documents.searchAutofocus.value"];
</script>
