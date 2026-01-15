<template>
  <v-container class="ma-2 pa-0">
    <template v-for="[key, filter] in Object.entries(filters)" :key="key">
      <v-hover>
        <template #default="{ isHovering, props: hover }">
          <v-row v-bind="hover" class="ma-0 pa-0">
            <v-col class="ps-0 py-2" :cols="15">
              <FilterMetadataEntry
                :document-type="documentType"
                :metadata="metadata"
                :filter="filter"
                :metadata-key="key"
                @update:filter="
                  delete filters[key];
                  filters[$event.metadata.key] = $event;
                  $metadataFilter.remove(documentType, key);
                  $metadataFilter.set(documentType, key, $event);
                "
              />
            </v-col>
            <v-col class="d-flex pe-0 py-2" :cols="1">
              <v-fade-transition>
                <v-icon
                  v-if="isHovering"
                  transition="fade-transition"
                  class="align-self-center"
                  :icon="mdiCloseCircle"
                  @click="
                    delete filters[key];
                    $metadataFilter.remove(documentType, key);
                  "
                />
              </v-fade-transition>
            </v-col>
          </v-row>
        </template>
      </v-hover>
    </template>
    <v-row>
      <v-col>
        <FilterMetadataEntry
          :metadata="metadata"
          :document-type="documentType"
          select-key-only
          @update:key-chosen="
            filters[$event] = {
              operation: NoFilterOperation,
              metadata: metadata.find(
                ({ key }) => key === $event,
              )!! as WithValue<Metadata>,
            }
          "
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { DocumentType } from "@/model/generated/graphql";
import FilterMetadataEntry from "./FilterMetadataEntry.vue";
import {
  NoFilterOperation,
  type FilterValue,
  type Metadata,
  type WithValue,
} from "@/utils/MetadataOperation";
import { useMetadataFilter } from "@/stores/metadataFilter";
import { type Ref } from "vue";
import { mdiCloseCircle } from "@mdi/js";

defineProps<{
  metadata: Metadata[];
  documentType: DocumentType;
}>();

const filters = defineModel<{ [key: string]: FilterValue<Metadata, true> }>(
  "filters",
  { default: {}, required: false },
);
const $metadataFilter = useMetadataFilter();
</script>
