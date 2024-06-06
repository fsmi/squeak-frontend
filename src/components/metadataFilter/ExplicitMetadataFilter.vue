<template>
  <v-container>
    <v-row>
      <v-col
        v-for="{ key, items, operation, metadata: mdata } in data.map(
          (entry) => {
            return { ...entry, metadata: metadataByName[entry.key].value };
          },
        )"
        :key="key"
        cols="12"
        :sm="mdata.type === 'List' ? 12 : 6"
        :md="mdata.type === 'List' ? 12 : 3"
      >
        <!-- @vue-skip Types do match -->
        <MetadataString
          v-if="metadataByName[key].value.type === 'String'"
          v-model="metadataByName[key].value"
          :items="items"
          :label="key"
          tooltip="question"
          @update:metadata="
            $metadatafilter.set(DocumentType.OralExam, key, {
              operation: operation,
              metadata: mdata,
            })
          "
        />
        <MetadataNumber
          v-else-if="metadataByName[key].value.type === 'Float'"
          v-model="metadataByName[key].value"
          :items="grades"
          :label="key"
          tooltip="question"
          @update:metadata="
            $metadatafilter.set(DocumentType.OralExam, key, {
              operation: operation,
              metadata: mdata,
            })
          "
        />
        <MetadataBoolean
          v-else-if="metadataByName[key].value.type === 'Boolean'"
          v-model="metadataByName[key].value"
          checkbox
          :label="key"
          tooltip="question"
        />
        <MetadataList
          v-else-if="metadataByName[key].value.type === 'List'"
          v-model="metadataByName[key].value"
          :label="key"
          :labels="items"
          tooltip="question"
          @update:metadata="
            $metadatafilter.set(DocumentType.OralExam, key, {
              operation: operation,
              metadata: mdata,
            })
          "
        />
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { DocumentType } from "@/model/generated/graphql";
import type { Metadata } from "@/utils/MetadataOperation";
import type { ExplicitMetadataDisplay } from "@/utils/MetadataExplicit";
import type { Ref } from "vue";
import { computed } from "vue";
import { ref } from "vue";
import MetadataString from "../metadata/MetadataString.vue";
import MetadataNumber from "../metadata/MetadataNumber.vue";
import MetadataBoolean from "../metadata/MetadataBoolean.vue";
import MetadataList from "../metadata/MetadataList.vue";
import { useMetadataFilter } from "@/stores/metadataFilter";

const props = defineProps<{
  metadata: Metadata[];
  data: ExplicitMetadataDisplay[];
}>();
const $metadataFilter = useMetadataFilter();
type MetadataByName = { [key: string]: Ref<Metadata> };
const metadataByName = computed(() =>
  props.metadata.reduce<MetadataByName>((acc, val, index) => {
    return {
      ...acc,
      [val.key]: ref(props.metadata[index]),
    };
  }, {}),
);
</script>
