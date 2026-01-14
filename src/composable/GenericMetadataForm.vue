<template>
  <v-col v-bind="sizes" class="pa-0 ma-0">
    <slot :update="update" />
  </v-col>
</template>
<script setup lang="ts">
import { useMetadata } from "@/stores/metadata";
import type {
  FilterOperation,
  Metadata,
  WithValue,
} from "@/utils/MetadataOperation";
import { DocumentType } from "@/model/generated/graphql";
import { useMetadataFilter } from "@/stores/metadataFilter";

const props = defineProps<{
  metadata: WithValue<Metadata>;
  sizes?: {
    xl?: number;
    lg?: number;
    md?: number;
    sm?: number;
    xs?: number;
    cols?: number;
  };
  filtering?: {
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
    if (props.metadata.value !== undefined) {
      useMetadataFilter().set(props.filtering.type, props.metadata.key, {
        operation: props.filtering.operation,
        metadata: props.metadata as WithValue<Metadata>,
      });
    }
  }
}
</script>
