<template>
    <MetadataList
      :items="metadata"
      :label="metadata.key"
      :tooltip="tooltip"
      :title="!!title"
      :desc="desc"
      :rules="rules"
      :validate-on="validateOn"
      :multiple="multiple"
      @update:metadata="() => {
        if (!!filtering) {
          filtering.filter.setFilter(filtering.type, metadata.key, {
            operation: filtering.operation,
            metadata: metadata,
          })
        }
      }
      "
    >
      <template #="{ item, emit }">
          <v-row v-if="item.type === 'Tuple'">
            <v-col>
              <MetadataString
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
              <MetadataString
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
              <MetadataNumber
                v-if="item.value[2].type === 'Int'"
                :metadata="item.value[2]"
                :label="metadata.key"
                :tooltip="tooltip"
                :title="title"
                :desc="desc"
                :validate-on="validateOn"
                @update:metadata="emit"
              />
            </v-col>
            <v-col>
              <MetadataString
                v-if="item.value[3].type === 'String'"
                :metadata="item.value[3]"
                label="course_list._fields.instructors"
                :tooltip="tooltip"
                :rules="rules"
                :validate-on="validateOn"
                @update:metadata="emit"
              />
            </v-col>
          </v-row>
      </template>
    </MetadataList>
  </template>
  
  <script lang="ts" setup>
  import { MetadataFilter, type InnerMetadata, type MetadataList as MList, type WithValue, type MetadataTuple } from "#imports";
  import { DocumentType } from "~/model/generated/graphql";
import type { CommonMetadataDiplay } from "~/utils/MetadataForm";
  
  const props = defineProps<{
    value?: WithValue<InnerMetadata<true, false>>[];
    filtering?: {
      filter: MetadataFilter;
      operation: FilterOperation;
      type: DocumentType;
    }
    multiple?: boolean;
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items">>();
  
  const def: WithValue<MetadataTuple<true>, true> = {
    type: "Tuple",
    value: [
    {
      type: "String",
      value: ""
    },
    {
      type: "String",
      value: ""
    },
    {
      type: "Int",
      value: new Date().getFullYear()
    },
    {
      type: "String",
      value: ""
    }
  ]
}

  const metadata: WithValue<MList<true, false>> & MetadataInfo = {
    type: "List",
    key: "course_list",
    value: props.value ?? [def],
    supportsComparison: false
  };
  </script>
  