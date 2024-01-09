<template>
  <MetadataListVue
    :items="metadata"
    :label="metadata.key"
    :tooltip="tooltip"
    :rules="rules"
    :validate-on="validateOn"
    :multiple="multiple"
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
        <v-col>
          <MetadataStringVue
            v-if="item.value[0].type === 'String'"
            :metadata="item.value[0]"
            label="course_list._fields.courses"
            :tooltip="tooltip"
            :rules="rules"
            :validate-on="validateOn"
            @update:metadata="emit"
          />
        </v-col>
        <v-col>
          <MetadataStringVue
            v-if="item.value[1].type === 'String'"
            :metadata="item.value[1]"
            label="course_list._fields.instructors"
            :tooltip="tooltip"
            :rules="rules"
            :validate-on="validateOn"
            @update:metadata="emit"
          />
        </v-col>
        <v-col>
          <MetadataNumberVue
            v-if="item.value[2].type === 'Int'"
            :metadata="item.value[2]"
            label="course_list._fields.year"
            :tooltip="tooltip"
            :validate-on="validateOn"
            @update:metadata="emit"
          />
        </v-col>
        <v-col>
          <MetadataStringVue
            v-if="item.value[3].type === 'String'"
            :metadata="item.value[3]"
            label="course_list._fields.attendance"
            :tooltip="tooltip"
            :rules="rules"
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
