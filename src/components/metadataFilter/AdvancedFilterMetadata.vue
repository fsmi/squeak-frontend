<template>
  <v-expansion-panels variant="accordion">
    <v-expansion-panel
      v-for="[key, filter] in Object.entries(
        $metadataFilter.get(props.documentType),
      )"
      :key="key"
    >
      <v-expansion-panel-title>
        <template #actions="{ expanded }">
          <v-btn
            :icon="mdiDelete"
            variant="text"
            @click.stop="
              () => {
                $metadataFilter.remove(documentType, filter.metadata!!.key);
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
          :metadatas="metadata"
          :filter="filter"
          @update:filter="
            $metadataFilter.set(documentType, $event.metadata.key, $event)
          "
        />
      </v-expansion-panel-text>
    </v-expansion-panel>
  </v-expansion-panels>
  <v-container>
    <v-row>
      <v-col>
        <FilterMetadataEntry
          :metadatas="metadata"
          @update:filter="newFilter = $event"
        />
      </v-col>
      <v-col cols="1">
        <v-btn
          :icon="mdiPlus"
          variant="text"
          style="float: right"
          @click="
            $metadataFilter.set(
              documentType,
              newFilter!!.metadata!!.key,
              newFilter!!,
            )
          "
        />
      </v-col>
    </v-row>
  </v-container>
  <!-- <div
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
      
    </v-card>
  </div> -->
</template>

<script setup lang="ts">
import { mdiChevronDown, mdiDelete, mdiPlus } from "@mdi/js";
import { DocumentType } from "@/model/generated/graphql";
import FilterMetadataEntry from "./FilterMetadataEntry.vue";
import { type FilterValue, type Metadata } from "@/utils/MetadataOperation";
import { useMetadataFilter } from "@/stores/metadataFilter";
import { ref } from "vue";

const props = defineProps<{
  metadata: Metadata[];
  documentType: DocumentType;
}>();

const $metadataFilter = useMetadataFilter();
const newFilter = ref<FilterValue<Metadata>>();
</script>
