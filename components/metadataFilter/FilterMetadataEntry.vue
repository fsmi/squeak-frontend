<template>
  <v-container>
    <v-row>
      <v-col :md="4">
        <v-select
          :items="
            filterOperation.metadata?.supportsComparison ?? false
              ? ExtendedFilterOperation
              : NormalFilterOperation
          "
          :item-title="(item) => $t(`metadataFilter.operator.${item.display}`)"
          :model-value="filterOperation.operation"
          return-object
          density="compact"
          @update:model-value="
            filterOperation.operation = $event;
            updateEvent();
          "
        />
      </v-col>
      <v-col :md="4">
        <v-select
          :items="metadatas"
          :item-title="(item) => item.key"
          :model-value="filterOperation.metadata"
          return-object
          density="compact"
          @update:model-value="
            filterOperation.metadata = $event;
            updateEvent();
          "
        />
      </v-col>
      <v-col
        :md="
          filterOperation.metadata?.type === 'List' ||
          filterOperation.metadata?.type === 'Tupel'
            ? 12
            : 4
        "
      >
        <MetadataAny
          v-if="
            !!filterOperation.metadata && filterOperation.operation.needs_data
          "
          :metadata="filterOperation.metadata"
          @update="
            filterOperation.metadata.value = $event.value;
            updateEvent();
          "
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { Metadata, NoFilterOperation } from "~/plugins/metadata";
import {
  ExtendedFilterOperation,
  MetadataFilterOperation,
  NormalFilterOperation,
} from "./FilterMetadata.vue";

const props = defineProps({
  metadatas: {
    type: Object as () => Metadata[],
    required: true,
  },
  value: {
    type: Object as () => MetadataFilterOperation,
    default: undefined,
    required: false,
  },
});

const emit = defineEmits<{
  (event: "update", data: MetadataFilterOperation): void;
}>();
let filterOperation: Ref<MetadataFilterOperation> = ref(
  props.value ?? { operation: NoFilterOperation }
);

const updateEvent = () => {
  if (
    !!filterOperation.value.metadata &&
    filterOperation.value.operation !== NoFilterOperation
  ) {
    emit("update", filterOperation.value);
  }
};
</script>
