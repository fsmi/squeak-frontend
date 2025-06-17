<template>
  <v-container>
    <v-row>
      <v-col :md="4">
        <v-select
          :items="
            (filterOperation.metadata?.supportsComparison ?? false)
              ? ExtendedFilterOperation
              : NormalFilterOperation
          "
          :item-title="
            (item: FilterOperation) =>
              $t(`metadataFilter.operator.${item.display}`)
          "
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
          :item-title="(item: Metadata) => $t(`metadata.${item.key}.label`)"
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
          filterOperation.metadata?.type === 'Tuple'
            ? 12
            : 4
        "
      >
        <metadata-any
          v-if="
            !!filterOperation.metadata && filterOperation.operation.needsData
          "
          v-model="filterOperation.metadata"
          @update:metadata="
            (data) => {
              if (!!filterOperation.metadata && !!data.value) {
                filterOperation.metadata.value =
                  data.value as typeof filterOperation.metadata.value;
              }
              updateEvent();
            }
          "
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import {
  ExtendedFilterOperation,
  NoFilterOperation,
  NormalFilterOperation,
  isValidFilterValue,
  type FilterOperation,
  type FilterValue,
  type Metadata,
} from "@/utils/MetadataOperation";
import type { Ref } from "vue";
import { ref } from "vue";
import MetadataAny from "../metadata/MetadataAny.vue";

const props = defineProps({
  metadatas: {
    type: Object as () => Metadata[],
    required: true,
  },
  filter: {
    type: Object as () => FilterValue<Metadata, true>,
    default: undefined,
    required: false,
  },
});

const emit = defineEmits<{
  (event: "update:filter", data: FilterValue<Metadata>): void;
}>();
const filterOperation: Ref<FilterValue<Metadata, true>> = ref(
  props.filter ?? { operation: NoFilterOperation },
);
const updateEvent = () => {
  if (
    isValidFilterValue(filterOperation.value) &&
    filterOperation.value.operation !== NoFilterOperation
  ) {
    emit("update:filter", filterOperation.value);
  }
};
</script>
