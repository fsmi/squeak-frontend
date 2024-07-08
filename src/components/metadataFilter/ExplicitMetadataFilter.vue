<template>
  <v-container>
    <v-row>
      <template v-for="{ key, items, operation } in data" :key="key">
        <component
          :is="components[key]"
          :value="filterValues[key]"
          :items="items"
          tooltip="question"
          @update:metadata="
            $metadataFilter.set(documentType, key, {
              operation: operation,
              metadata: $event,
            })
          "
        />
      </template>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { DocumentType } from "@/model/generated/graphql";
import type { Metadata, WithValue } from "@/utils/MetadataOperation";
import type { ExplicitMetadataDisplay } from "@/utils/MetadataExplicit";
import type { Ref } from "vue";
import { computed } from "vue";
import { ref } from "vue";
import { useMetadataFilter } from "@/stores/metadataFilter";
import { components } from "@/utils/MetadataFormComponents";

const props = defineProps<{
  metadata: Metadata[];
  data: ExplicitMetadataDisplay[];
  documentType: DocumentType;
}>();

const $metadataFilter = useMetadataFilter();

const filterValues = computed(() => {
  const existingValues: Array<[string, WithValue<Metadata>["value"]]> =
    Object.entries($metadataFilter.get(props.documentType))
      .filter(([k, v]) =>
        props.data.find(
          ({ key, operation }) =>
            key == k && v.operation.display == operation.display,
        ),
      )
      .map(([k, { metadata }]) => [k, metadata.value]);
  console.log(
    "values changed",
    Object.fromEntries(existingValues),
    $metadataFilter.get(props.documentType),
    props.data,
  );
  return Object.fromEntries(existingValues);
});
</script>
