<template>
  <v-container>
    <v-row>
      <v-col v-for="{ key, operation } in data" :key="key">
        <component
          :is="metadataFormComponents[key]"
          :metadata="filterValues[key]"
          tooltip="question"
          @update:metadata="
            ($event: WithValue<Metadata>) => {
              if ($event.value) {
                $metadataFilter.set(documentType, key, {
                  operation: operation,
                  metadata: $event,
                });
              } else {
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
import type { Metadata, WithValue } from "@/utils/MetadataOperation";
import type { ExplicitMetadataDisplay } from "@/utils/MetadataExplicit";
import { computed } from "vue";
import { useMetadataFilter } from "@/stores/metadataFilter";
import { metadataFormComponents } from "@/utils/MetadataFormComponents";

const props = defineProps<{
  metadata: Metadata[];
  data: ExplicitMetadataDisplay[];
  documentType: DocumentType;
}>();

const $metadataFilter = useMetadataFilter();

const filterValues = computed(() => {
  const existingValues: Array<[string, WithValue<Metadata>]> = Object.entries(
    $metadataFilter.get(props.documentType),
  )
    .filter(([k, v]) =>
      props.data.find(
        ({ key, operation }) =>
          key == k && v.operation.display == operation.display,
      ),
    )
    .map(([k, { metadata }]) => [k, metadata]);
  return Object.fromEntries(existingValues);
});
</script>
