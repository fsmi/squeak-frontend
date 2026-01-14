<template>
  <v-container>
    <template v-for="[key, filter] in Object.entries(filters)" :key="key">
      <v-hover>
        <template #default="{ isHovering, props: hover }">
          <v-row v-bind="hover" class="ma-0 pa-0">
            <v-col class="ma-0 pa-0" :cols="15">
              <FilterMetadataEntry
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
            <v-col :cols="1">
              <v-fade-transition>
                <v-icon
                  v-if="isHovering"
                  transition="fade-transition"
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
          select-key-only
          @update:key-chosen="
            filters[$event] = {
              operation: NoFilterOperation,
              metadata: metadata.value.find(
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
import { ref, type Ref } from "vue";
import { mdiCloseCircle } from "@mdi/js";

const props = defineProps<{
  metadata: Ref<Metadata[]>;
  documentType: DocumentType;
}>();

const filters = defineModel<{ [key: string]: FilterValue<Metadata, true> }>(
  "filters",
  { default: {}, required: false },
);
const $metadataFilter = useMetadataFilter();
const newFilter = ref<FilterValue<Metadata, true>>({
  operation: NoFilterOperation,
});
</script>
