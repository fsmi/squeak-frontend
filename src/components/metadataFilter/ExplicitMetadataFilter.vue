<template>
  <v-container class="pa-2">
    <v-row>
      <v-col v-for="{ key, operation } in data" :key="key" :cols="12" :lg="3">
        <component
          :is="metadataFormComponents[key]"
          v-model:metadata="metadataByKey[key]"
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
              console.log('update', $event);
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
import { computed } from "vue";
import { useMetadataFilter } from "@/stores/metadataFilter";
import { metadataFormComponents } from "@/utils/MetadataFormComponents";

const $metadataFilter = useMetadataFilter();
const props = defineProps<{
  metadata: Metadata[];
  data: ExplicitMetadataDisplay[];
  documentType: DocumentType;
}>();

const filters = defineModel<{ [key: string]: FilterValue<Metadata, true> }>(
  "filters",
  { required: true },
);
const metadataByKey = computed<{ [key: string]: Metadata }>(() => {
  const entries = props.data.map(({ key }) => [
    key,
    props.metadata.find((m) => m.key === key),
  ]);
  return Object.fromEntries(entries);
});
</script>
