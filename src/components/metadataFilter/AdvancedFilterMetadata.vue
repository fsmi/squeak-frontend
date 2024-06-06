<template>
  <div
    v-for="([type, mdata], index) in Object.entries(props.metadata) as [
      DocumentType,
      Metadata[],
    ][]"
    :key="index"
  >
    <v-card class="mt-4">
      <v-card-title>
        {{ $t(DocumentTypeToLocalizationId[type]) }}
      </v-card-title>
      <v-expansion-panels variant="accordion">
        <v-expansion-panel
          v-for="[key, filter] in documentFilters[type]"
          :key="key"
        >
          <v-expansion-panel-title>
            <template #actions="{ expanded }">
              <v-btn
                :icon="mdiDelete"
                variant="text"
                @click.stop="
                  () => {
                    $metadataFilter.remove(type, filter.metadata!!.key);
                  }
                "
              />
              <v-btn
                class="animate"
                :icon="mdiChevronDown"
                :class="expanded ? 'rotate' : ''"
                variant="text"
              />
            </template>
            {{
              $t(`metadataFilter.operator.${filter.operation.display}`) +
              " " +
              `${key}`
            }}
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <FilterMetadataEntry
              :metadatas="mdata"
              :filter="filter"
              @update:filter="
                console.log('updating', $event);
                $metadataFilter.set(type, $event.metadata.key, $event);
              "
            />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
      <v-container>
        <v-row>
          <v-col>
            <FilterMetadataEntry
              :metadatas="mdata"
              @update:filter="newFilter[type] = $event"
            />
          </v-col>
          <v-col cols="1">
            <v-btn
              :icon="mdiPlus"
              variant="text"
              style="float: right"
              @click="
                $metadataFilter.replace(type, {
                  [newFilter[type]!!.metadata!!.key]: newFilter[type]!!,
                })
              "
            />
          </v-col>
        </v-row>
      </v-container>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronDown, mdiDelete, mdiPlus } from "@mdi/js";
import { DocumentType } from "@/model/generated/graphql";
import FilterMetadataEntry from "./FilterMetadataEntry.vue";
import { type FilterValue, type Metadata } from "@/utils/MetadataOperation";
import {
  DocumentTypeToLocalizationId,
  type PerDocument,
} from "@/utils/DocumentType";
import {
  useMetadataFilter,
  type DocumentMetadataFilter,
} from "@/stores/metadataFilter";
import { storeToRefs } from "pinia";
import { computed, type ComputedRef, type Ref } from "vue";
import { watch } from "vue";

const props = defineProps<{
  metadata: { [key in DocumentType]?: Metadata[] };
}>();

const $metadataFilter = useMetadataFilter();
const newFilter: Partial<PerDocument<FilterValue<Metadata>>> = {};
const currentFilters: Ref<DocumentMetadataFilter> =
  storeToRefs($metadataFilter).filters;
const documentFilters: ComputedRef<
  PerDocument<[string, FilterValue<Metadata>][]>
> = computed(() => {
  const entries = Object.entries(props.metadata).map(([type]) => [
    type,
    Object.entries(currentFilters.value[type as DocumentType]),
  ]);
  return Object.fromEntries(entries);
});
$metadataFilter.$subscribe(() => console.log("running documentFilters"));
watch(currentFilters, () => {
  console.log("running documentFilters");
});
</script>
