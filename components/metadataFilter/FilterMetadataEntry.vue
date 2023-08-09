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
          filterOperation.metadata?.type === 'Tuple'
            ? 12
            : 4
        "
      >
        <MetadataAny
          v-if="
            !!filterOperation.metadata && filterOperation.operation.needsData
          "
          :metadata="filterOperation.metadata"
          @update="
            (data) => {
              if (!!filterOperation.metadata && !!data.value) {
                filterOperation.metadata.value = data.value;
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
  FilterValue,
  Metadata,
  NoFilterOperation,
  NormalFilterOperation,
  isValidFilterValue,
} from "~/utils/MetadataOperation";

const props = defineProps({
  metadatas: {
    type: Object as () => Metadata[],
    required: true,
  },
  value: {
    type: Object as () => FilterValue<true>,
    default: undefined,
    required: false,
  },
});

const emit = defineEmits<{
  (event: "update", data: FilterValue): void;
}>();
let filterOperation: Ref<FilterValue<true>> = ref(
  props.value ?? { operation: NoFilterOperation }
);
const updateEvent = () => {
  if (
    isValidFilterValue(filterOperation.value) &&
    filterOperation.value.operation !== NoFilterOperation
  ) {
    emit("update", filterOperation.value);
  }
};
</script>
