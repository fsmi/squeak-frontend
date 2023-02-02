<template>
  <v-container id="container" fluid>
    <v-row>
      <v-col cols="8">
        <v-sheet class="pa-1 ma-1">
          <DocumentFilterSettings @filter-options="filterData = $event" />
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
import { DocumentFilter } from "~/model/generated/graphql";

// default FilterOptions
const filterData = useState<DocumentFilter[]>(() => [{ public: true }]);
</script>
