<template>
  <div
    v-for="([type, mdata], index) in Object.entries(props.metadata)"
    :key="index"
  >
    <v-card class="mt-4">
      <v-card-title>
        {{ $t(DocumentTypeToLocalizationId[type as DocumentType]) }}
      </v-card-title>
      <v-expansion-panels variant="accordion">
        <v-expansion-panel
          v-for="[key, filter] in Object.entries(
            currentFilters[type as DocumentType],
          )"
          :key="key"
        >
          <v-expansion-panel-title>
            <template #actions="{ expanded }">
              <v-btn
                :icon="mdiDelete"
                variant="text"
                @click.stop="
                  () => {
                    filters.removeFilter(
                      type as DocumentType,
                      filter.metadata!!.key,
                    );
                  }
                "
              />
              <v-btn
                class="animate"
                :icon="mdiChevronDown"
                :class="expanded ? 'rotate' : ''"
                variant="text"
              />
            </template>
            {{
              $t(`metadataFilter.operator.${filter.operation.display}`) +
              " " +
              `${key}`
            }}
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <FilterMetadataEntry
              :metadatas="mdata"
              :filter="filter"
              @update:filter="
                filters.setFilter(
                  type as DocumentType,
                  $event.metadata.key,
                  $event,
                )
              "
            />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
      <v-container>
        <v-row>
          <v-col>
            <FilterMetadataEntry
              :metadatas="mdata"
              @update:filter="newFilter[type as DocumentType] = $event"
            />
          </v-col>
          <v-col cols="1">
            <v-btn
              :icon="mdiPlus"
              variant="text"
              style="float: right"
              @click="
                filters.addFilter(type as DocumentType, {
                  [newFilter[type as DocumentType]!!.metadata!!.key]:
                    newFilter[type as DocumentType]!!,
                })
              "
            />
          </v-col>
        </v-row>
      </v-container>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronDown, mdiDelete, mdiPlus } from "@mdi/js";
import { DocumentType } from "@/model/generated/graphql";
import FilterMetadataEntry from "./FilterMetadataEntry.vue";
import type { FilterValue, Metadata } from "@/utils/MetadataOperation";
import {
  DocumentTypeToLocalizationId,
  type PerDocument,
} from "@/utils/DocumentType";
import type {
  DocumentMetadataFilter,
  MetadataFilter,
} from "@/utils/MetadataFilter";

const props = defineProps<{
  filters: MetadataFilter;
  metadata: { [key in DocumentType]?: Metadata<true>[] };
}>();

const newFilter: Partial<PerDocument<FilterValue<Metadata<true>, true>>> = {};
let currentFilters: DocumentMetadataFilter = props.filters.get();
props.filters.attach((filters) => (currentFilters = filters));
</script>
