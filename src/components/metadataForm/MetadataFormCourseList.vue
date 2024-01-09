<template>
  <MetadataListVue
    :items="metadata"
    :label="metadata.key"
    $attrs
    @update:metadata="
      () => {
        if (
          !!filtering &&
          useMetadata().metadatas[filtering.type]?.find(
            (m) => m.key === metadata.key,
          ) !== undefined
        ) {
          filtering.filter.setFilter(filtering.type, metadata.key, {
            operation: filtering.operation,
            metadata: metadata,
          });
        }
      }
    "
  >
    <template #default="{ item, emit }">
      <v-row v-if="item.type === 'Tuple'">
        <v-col v-for="(field, index) in item.value" :key="labels[index]">
          <MetadataStringVue
            v-if="field.type === 'String'"
            :metadata="field"
            :label="`course_list._fields.${labels[index]}`"
            :tooltip="tooltip"
            :rules="rules"
            :validate-on="validateOn"
            @update:metadata="emit"
          />
          <MetadataNumberVue
            v-if="field.type === 'Int'"
            :metadata="field"
            :label="`course_list._fields.${labels[index]}`"
            :tooltip="tooltip"
            :validate-on="validateOn"
            @update:metadata="emit"
          />
        </v-col>
      </v-row>
    </template>
  </MetadataListVue>
</template>

<script lang="ts" setup>
import {
  type FilterOperation,
  type InnerMetadata,
  type MetadataList as MList,
  type MetadataInfo,
  type MetadataTuple,
  type WithValue,
} from "@/utils/MetadataOperation";
import { DocumentType } from "@/model/generated/graphql";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import type { MetadataFilter } from "@/utils/MetadataFilter";
import MetadataListVue from "../metadata/MetadataList.vue";
import MetadataStringVue from "../metadata/MetadataString.vue";
import MetadataNumberVue from "../metadata/MetadataNumber.vue";
import { useMetadata } from "@/stores/metadata";

const props = defineProps<
  {
    value?: WithValue<InnerMetadata<true, false>>[];
    filtering?: {
      filter: MetadataFilter;
      operation: FilterOperation;
      type: DocumentType;
    };
    multiple?: boolean;
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items">
>();

const labels = ["courses, instructors, year, attendance"];
const def: WithValue<MetadataTuple<true>, true> = {
  type: "Tuple",
  value: [
    {
      type: "String",
      value: "",
    },
    {
      type: "String",
      value: "",
    },
    {
      type: "Int",
      value: new Date().getFullYear(),
    },
    {
      type: "String",
      value: "",
    },
  ],
};

const metadata: WithValue<MList<true, false>> & MetadataInfo = {
  type: "List",
  key: "course_list",
  value: props.value ?? [def],
  supportsComparison: false,
};
</script>
