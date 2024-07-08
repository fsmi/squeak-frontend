<template>
  <GenericMetadataForm
    :metadata="metadata"
    :sizes="{ cols: 12 }"
    :filtering="filtering"
  >
    <template #default="{ update }">
      <MetadataListVue
        v-model="metadata"
        :label="metadata.key"
        :tooltip="tooltip"
        :rules="rules"
        :validate-on="validateOn"
        :multiple="multiple"
        @update:metadata="
          update();
          emit('update:metadata', metadata);
          emit('update:input', metadataToInput(metadata));
        "
      >
        <template #title="_props">
          <slot name="title" v-bind="_props" />
        </template>
        <template #default="{ item, emit: _emit }">
          <v-row v-if="item.type === 'Tuple'">
            <v-col v-for="(field, index) in item.value" :key="labels[index]">
              <MetadataStringVue
                v-if="item.value[0].type === 'String' && index === 0"
                v-model="item.value[0]"
                :label="`course_list._fields.${labels[index]}`"
                :tooltip="tooltip"
                :rules="rules"
                :validate-on="validateOn"
                @update:metadata="_emit(item)"
              >
                <template #default="{ update: _update, texts, model }">
                  <LectureSelection
                    v-model="model.value"
                    :lectures="lectures"
                    single
                    variant="outlined"
                    density="compact"
                    :label="texts?.label"
                    @update:single="
                      _update(
                        lectures.find(({ id }) => id === $event)?.displayName,
                      )
                    "
                  />
                </template>
              </MetadataStringVue>
              <MetadataStringVue
                v-if="item.value[1].type === 'String' && index === 1"
                v-model="item.value[1]"
                :label="`course_list._fields.${labels[index]}`"
                :tooltip="tooltip"
                :rules="rules"
                :validate-on="validateOn"
                @update:metadata="_emit(item)"
              >
                <template #default="{ update: _update, texts, model }">
                  <ExaminerSelection
                    v-model="model.value"
                    :examiners="examiners"
                    single
                    variant="outlined"
                    density="compact"
                    :label="texts?.label"
                    @update:single="
                      _update(
                        examiners.find(({ id }) => id === $event)?.displayName,
                      )
                    "
                  />
                </template>
              </MetadataStringVue>
              <MetadataNumberVue
                v-if="item.value[2].type === 'Int' && index === 2"
                v-model="item.value[2]"
                :label="`course_list._fields.${labels[index]}`"
                :tooltip="tooltip"
                :validate-on="validateOn"
                @update:metadata="_emit(item)"
              />
              <MetadataStringVue
                v-if="item.value[3].type === 'String' && index === 3"
                v-model="item.value[3]"
                :label="`course_list._fields.${labels[index]}`"
                :tooltip="tooltip"
                :rules="rules"
                :validate-on="validateOn"
                @update:metadata="_emit(item)"
              />
            </v-col>
          </v-row>
        </template>
      </MetadataListVue>
    </template>
  </GenericMetadataForm>
</template>

<script lang="ts" setup>
import {
  metadataToInput,
  type FilterOperation,
  type InnerMetadata,
  type MetadataList as MList,
  type MetadataInfo,
  type MetadataTuple,
  type WithValue,
} from "@/utils/MetadataOperation";
import { DocumentType, type MetadataInput } from "@/model/generated/graphql";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";

import MetadataListVue from "../metadata/MetadataList.vue";
import MetadataStringVue from "../metadata/MetadataString.vue";
import MetadataNumberVue from "../metadata/MetadataNumber.vue";
import GenericMetadataForm from "@/composable/GenericMetadataForm.vue";
import { ref } from "vue";
import LectureSelection from "../form/LectureSelection.vue";
import { storeToRefs } from "pinia";
import { useLectures } from "@/stores/lectures";
import ExaminerSelection from "../form/ExaminerSelection.vue";
import { useExaminers } from "@/stores/examiners";
import { watch } from "vue";

const props = defineProps<
  {
    metadata?: WithValue<MList> & MetadataInfo;
    value?: WithValue<InnerMetadata>[];
    filtering?: {
      operation: FilterOperation;
      type: DocumentType;
    };
    multiple?: boolean;
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items">
>();
const emit = defineEmits<{
  (e: "update:input", v: MetadataInput): void;
  (e: "update:metadata", v: WithValue<MList & MetadataInfo>): void;
}>();

const labels = ["courses", "instructors", "year", "attendance"];
const def: WithValue<MetadataTuple> = {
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

const metadata = ref<WithValue<MList> & MetadataInfo>(
  props.metadata ?? {
    type: "List",
    key: "course_list",
    value: props.value ?? [def],
    supportsComparison: false,
    optional: false,
  },
);
const lectures = storeToRefs(useLectures()).data;
const examiners = storeToRefs(useExaminers()).data;
watch(props, () => {
  if (props.metadata) {
    metadata.value = props.metadata;
  } else {
    metadata.value.value = props.value ?? metadata.value.value;
  }
});
</script>
