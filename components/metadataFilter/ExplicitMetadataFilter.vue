<template>
  <v-container>
    <v-row>
      <v-col 
        v-for="{key, items, operation, metadata} in data.map((entry) => { return {...entry, metadata: metadataByName[entry.key].value}})"
        :key="key"
        cols="12" 
        :sm="metadata.type === 'List' ? 12 : 6" 
        :md="metadata.type === 'List' ? 12 : 3"
      >
        <MetadataString
          v-if="metadata.type === 'String'"
          :metadata="metadata"
          :items="(items as string[])"
          @update:metadata="filter.setFilter(DocumentType.OralExam, key, { operation: operation, metadata: metadata})"
          :label="key"
          tooltip="question"
        />
        <MetadataNumber
          v-else-if="metadata.type === 'Float'"
          :metadata="metadata"
          :items="grades"
          @update:metadata="filter.setFilter(DocumentType.OralExam, key, { operation: operation, metadata: metadata})"
          :label="key"
          tooltip="question"
        />
        <MetadataBoolean
          v-else-if="metadata.type === 'Boolean'"
          :metadata="metadata"
          checkbox
          :label="key"
          tooltip="question"
        />
        <MetadataList
          v-if="metadata.type === 'List'"
          :items="metadata"
          @update:metadata="filter.setFilter(DocumentType.OralExam, key, { operation: operation, metadata: metadata})"
          :labels="(items as string[])"
        />
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { MetadataFilter } from "#imports";
import { DocumentType } from "~/model/generated/graphql";
import { grades } from "~/utils/Grades";
import { FilterOperation, Metadata } from "~/utils/MetadataOperation"

const props = defineProps<{
  metadata: Metadata<true>[];
  filter: MetadataFilter;
  data: {key: string, operation: FilterOperation, items?: (string | number)[]}[];
}>();
console.log(props.data);
type MetadataByName = { [key: string]: Ref<Metadata<true>> }
const metadataByName = computed(() =>
  props.metadata.reduce<MetadataByName>(
    (acc, val, index) => {
      return {
        ...acc,
        [val.key]: ref(props.metadata[index])
      };
    },
    {},
  )
)
</script>
