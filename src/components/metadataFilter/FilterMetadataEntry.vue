{}
<template>
  <v-container class="ma-0 pa-0">
    <div class="d-flex flex-row">
      <v-col :cols="2" class="ma-0 pa-0 pe-2">
        <v-select
          v-model="filterOperation"
          density="compact"
          variant="outlined"
          hide-details="auto"
          :items="undefined"
        >
          <template #selection>
            <template v-if="filterOperation.metadata">
              {{ $t(`metadata.${filterOperation.metadata.key}.label`) }}
            </template>
            <template v-else>
              {{ $t("metadataFilter.advanced.selectKey") }}
            </template>
          </template>
          <template #no-data>
            <v-sheet>
              <v-container>
                <v-row>
                  <v-col
                    v-for="(data, index) in metadata.value"
                    :key="index"
                    class="ma-0 pa-2"
                    :cols="4"
                  >
                    <v-btn
                      variant="flat"
                      class="w-100 pa-0 ma-0"
                      @click="
                        () => {
                          if (!selectKeyOnly) {
                            filterOperation!!.metadata =
                              data as WithValue<Metadata>;
                          }
                          emit('update:key-chosen', data.key);
                        }
                      "
                    >
                      {{ $t(`metadata.${data.key}.label`) }}
                    </v-btn>
                  </v-col>
                </v-row>
              </v-container>
            </v-sheet>
          </template>
        </v-select>
      </v-col>
      <v-col :cols="2" class="ma-0 pa-0 px-2">
        <v-select
          v-if="filterOperation.metadata !== undefined"
          :items="
            (filterOperation.metadata.supportsComparison ?? false)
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
          hide-details="auto"
          @update:model-value="filterOperation.operation = $event"
        />
      </v-col>
      <v-col class="ma-0 pa-0 ps-2">
        <MetadataAny
          v-if="
            !!filterOperation.metadata && filterOperation.operation.needsData
          "
          v-model="filterOperation.metadata"
          density="compact"
          hide-details="auto"
          @update:metadata="
            (data) => {
              if (!!filterOperation.metadata && !!data.value) {
                filterOperation.metadata.value =
                  data.value as typeof filterOperation.metadata.value;
              }
            }
          "
        />
      </v-col>
    </div>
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
  type WithValue,
} from "@/utils/MetadataOperation";
import type { Ref } from "vue";
import { ref } from "vue";
import MetadataAny from "../metadata/MetadataAny.vue";

const props = defineProps<{
  metadata: Ref<Metadata[]>;
  selectKeyOnly?: boolean;
  filter?: FilterValue<Metadata, true>;
}>();

const emit = defineEmits<{
  (event: "update:filter", data: FilterValue<Metadata>): void;
  (event: "update:key-chosen", key: Metadata["key"]): void;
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
