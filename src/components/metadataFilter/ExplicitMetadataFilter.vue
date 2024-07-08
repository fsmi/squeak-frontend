<template>
  <v-container>
    <v-row>
      <template
        v-for="{ key, items, operation, metadata: mdata } in data.map(
          (entry) => {
            return { ...entry, metadata: metadataByName[entry.key].value };
          },
        )"
        :key="key"
      >
        <component
          :is="components[key]"
          v-model="metadataByName[key].value"
          :items="items"
          tooltip="question"
          @update:input="
            $metadataFilter.set(documentType, key, {
              operation: operation,
              metadata: mdata as WithValue<Metadata>,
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

type MetadataByName = { [key: string]: Ref<Metadata> };
const metadataByName = computed(() =>
  props.metadata.reduce<MetadataByName>((acc, val, index) => {
    return {
      ...acc,
      [val.key]: ref(props.metadata[index]),
    };
  }, {}),
);
</script>
