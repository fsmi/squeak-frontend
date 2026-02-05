{}
<template>
  <v-container class="ma-0 pa-0">
    <v-row>
      <v-col :cols="12" :sm="6" :md="2" class="pe-2">
        <v-select
          :model-value="{}"
          density="compact"
          variant="outlined"
          hide-details="auto"
          :items="undefined"
        >
          <template #selection>
            <template v-if="filter.metadata">
              {{ $t(`metadata.${filter.metadata.key}.label`) }}
            </template>
            <template v-else>
              {{ $t("metadataFilter.advanced.selectKey") }}
            </template>
          </template>
          <template #no-data>
            <v-sheet>
              <v-list>
                <v-list-item
                  v-for="{ name, entries } in metadataGroup"
                  :key="name"
                >
                  <v-list-item-title>
                    <span class="font-weight-bold">
                      {{ $t(`metadataFilter.advanced.groupHeaders.${name}`) }}
                    </span>
                  </v-list-item-title>
                  <v-container class="">
                    <v-row>
                      <v-col
                        v-for="(data, index) in entries"
                        :key="index"
                        class="ma-0 pa-2"
                        :cols="12"
                        :md="4"
                      >
                        <v-btn
                          variant="flat"
                          class="w-100 pa-0 ma-0"
                          @click="
                            () => {
                              if (!selectKeyOnly) {
                                filter!!.metadata = data as WithValue<Metadata>;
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
                </v-list-item>
              </v-list>
            </v-sheet>
          </template>
        </v-select>
      </v-col>
      <v-col :cols="12" :sm="6" :md="2" class="px-2">
        <v-select
          v-if="filter.metadata !== undefined"
          v-model="filter.operation"
          :items="
            (filter.metadata.supportsComparison ?? false)
              ? ExtendedFilterOperation
              : NormalFilterOperation
          "
          :item-title="
            (item: FilterOperation) =>
              $t(`metadataFilter.operator.${item.display}`)
          "
          return-object
          density="compact"
          hide-details="auto"
          variant="outlined"
          class="h-100"
          @update:model-value.self="update()"
        />
      </v-col>
      <v-col
        v-if="!!filter.metadata && filter.operation.needsData"
        :cols="12"
        :md="8"
        class="ps-2"
      >
        <component
          :is="metadataFormComponents[filter.metadata.key]"
          class="ma-0 h-100"
          :metadata="clone(filter.metadata)"
          density="compact"
          hide-details="auto"
          tooltip="description"
          :sizes="{ sm: 12, cols: 12 }"
          :multiple="false"
          @update:metadata="
            if (!!filter.metadata && !!$event.value) {
              filter.metadata.value =
                $event.value as typeof filter.metadata.value;
              update();
            }
          "
        >
          <template #title />
        </component>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import {
  ExtendedFilterOperation,
  NoFilterOperation,
  NormalFilterOperation,
  type FilterOperation,
  type FilterValue,
  type Metadata,
  type WithValue,
} from "@/utils/MetadataOperation";
import { computed, ref } from "vue";
import { metadataGroupedOrder } from "@/config/constants";
import type { DocumentType } from "@/model/generated/graphql";
import { metadataFormComponents } from "@/utils/MetadataFormComponents";
import clone from "nanoclone";

const props = defineProps<{
  metadata: Metadata[];
  selectKeyOnly?: boolean;
  filter?: FilterValue<Metadata, true>;
  documentType: DocumentType;
}>();

const metadataGroup = computed(() => {
  if (metadataGroupedOrder[props.documentType] === undefined) {
    return undefined;
  }
  const groups = metadataGroupedOrder[props.documentType]!.map(
    ([name, keys]) => {
      console.log(name, props.metadata);
      const values = props.metadata.filter(({ key }) => keys.includes(key));
      return {
        name,
        entries: values,
      };
    },
  );

  const specifiedMetadata = groups
    .flatMap(({ entries }) => entries)
    .map(({ key }) => key);
  const others = props.metadata.filter(
    ({ key }) => !specifiedMetadata.includes(key),
  );
  if (others.length > 0) {
    groups.push({ name: "other", entries: others });
  }

  return groups;
});

const emit = defineEmits<{
  (event: "update:filter", data: FilterValue<Metadata>): void;
  (event: "update:key-chosen", key: Metadata["key"]): void;
}>();
const filter = ref<FilterValue<Metadata, true>>(
  props.filter ?? { operation: NoFilterOperation },
);
// const filterOperation: Ref<> = ref(
//   props.filter ?? { operation: NoFilterOperation },
// );

const update = () => {
  console.log(filter.value);
  if (
    !filter.value.operation.needsData ||
    filter.value.metadata?.value !== undefined
  ) {
    emit("update:filter", filter.value as FilterValue<Metadata>);
  }
};
</script>
