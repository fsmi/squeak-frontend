<template>
  <v-container id="container" fluid>
    <v-row>
      <v-col cols="8">
        <v-sheet class="pa-1 ma-1">
          <DocumentFilter @filter-options="filterData = $event" />
          <ClientOnly>
            <DocumentTable :filter-data="filterData" />
          </ClientOnly>
        </v-sheet>
      </v-col>

      <v-col cols="4">
        <v-sheet class="pa-1 ma-1">
          <ClientOnly>
            <cart />
          </ClientOnly>
        </v-sheet>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { DocumentType } from "~/model/generated/graphql";

// default FilterOptions
const filterData = ref<{
  lectureIds?: string[];
  examinerIds?: string[];
  documentTypes?: DocumentType[];
  showHidden: boolean;
  onlyDownloadable: boolean;
  onlyExcellent: boolean;
}>({ showHidden: false, onlyDownloadable: false, onlyExcellent: false });
</script>
