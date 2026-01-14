<template>
  <v-container class="pa-2">
    <v-row>
      <v-col v-for="{ key, operation } in data" :key="key">
        <component
          :is="metadataFormComponents[key]"
          :metadata="filterValues[key]"
          tooltip="question"
          clearable
          hide-details="auto"
          density="compact"
          @update:clear="
            delete filters[key];
            $metadataFilter.remove(documentType, key);
          "
          @update:metadata="
            ($event: WithValue<Metadata>) => {
              if ($event.value) {
                filters[key] = { operation, metadata: $event };
                $metadataFilter.set(
                  documentType,
                  key,
                  filters[key] as FilterValue<Metadata>,
                );
              } else {
                delete filters[key];
                $metadataFilter.remove(documentType, key);
              }
            }
          "
        />
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { DocumentType } from "@/model/generated/graphql";
import type {
  FilterValue,
  Metadata,
  WithValue,
} from "@/utils/MetadataOperation";
import type { ExplicitMetadataDisplay } from "@/utils/MetadataExplicit";
import { computed, watch, type Ref } from "vue";
import { useMetadataFilter } from "@/stores/metadataFilter";
import { metadataFormComponents } from "@/utils/MetadataFormComponents";

const $metadataFilter = useMetadataFilter();
const props = defineProps<{
  data: ExplicitMetadataDisplay[];
  documentType: DocumentType;
}>();

const filters = defineModel<{ [key: string]: FilterValue<Metadata, true> }>(
  "filters",
  { default: {}, required: true },
);

const filterValues = computed(() => {
  const existingValues: Array<[string, WithValue<Metadata>]> = Object.entries(
    filters.value,
  )
    .filter(([k, v]) =>
      props.data.find(
        ({ key, operation }) =>
          key == k && v.operation.display == operation.display,
      ),
    )
    .filter(
      ([, { metadata }]) =>
        metadata !== undefined && metadata.value !== undefined,
    )
    .map(([k, { metadata }]) => [k, metadata as WithValue<Metadata>]);
  return Object.fromEntries(existingValues);
});
</script>
