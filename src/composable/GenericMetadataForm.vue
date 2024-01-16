<template>
  <slot :update="update" />
</template>
<script setup lang="ts">
import { useMetadata } from "@/stores/metadata";
import type { MetadataFilter } from "@/utils/MetadataFilter";
import type {
  FilterOperation,
  Metadata,
  WithValue,
} from "@/utils/MetadataOperation";
import { DocumentType } from "@/model/generated/graphql";

const props = defineProps<{
  metadata: WithValue<Metadata<true>>;
  filtering?: {
    filter: MetadataFilter;
    operation: FilterOperation;
    type: DocumentType;
  };
}>();

function update() {
  if (
    !!props.filtering &&
    useMetadata().metadatas[props.filtering.type]?.find(
      (m) => m.key === props.metadata.key,
    ) !== undefined
  ) {
    props.filtering.filter.setFilter(props.filtering.type, props.metadata.key, {
      operation: props.filtering.operation,
      metadata: props.metadata,
    });
  }
}
</script>
