<template>
  <GenericMetadataForm
    :metadata="courseList"
    :sizes="{ cols: 12 }"
    :filtering="filtering"
  >
    <template #default="{ update }">
      <slot
        name="title"
        :label="$t(`metadata.${courseList.key}.label`)"
        :question="$t(`metadata.${courseList.key}.question`)"
      />
      <v-row>
        <v-col :md="3" :cols="12">
          <MetadataStringVue
            v-model="newCourse.course"
            :label="`course_list._fields.courses`"
            :tooltip="tooltip"
            :rules="rules"
            :validate-on="validateOn"
          >
            <template #default="{ update: _update, texts }">
              <LectureSelection
                v-model="newCourse.course.model"
                variant="outlined"
                density="compact"
                hide-details="auto"
                :label="texts?.label"
                create-unvalidated
                @update:lectures="_update($event?.displayName)"
              />
            </template>
          </MetadataStringVue>
        </v-col>
        <v-col :md="3" :cols="12">
          <MetadataStringVue
            v-model="newCourse.instructor"
            :label="`course_list._fields.instructors`"
            :tooltip="tooltip"
            :rules="rules"
            :validate-on="validateOn"
          >
            <template #default="{ update: _update, texts }">
              <ExaminerSelection
                v-model="newCourse.instructor.model"
                variant="outlined"
                density="compact"
                hide-details="auto"
                :label="texts?.label"
                create-unvalidated
                @update:examiners="_update($event?.displayName)"
              />
            </template>
          </MetadataStringVue>
        </v-col>
        <v-col :md="3" :cols="12">
          <MetadataNumberVue
            v-model="newCourse.year"
            :label="`course_list._fields.year`"
            :tooltip="tooltip"
            hide-details="auto"
            :validate-on="validateOn"
          />
        </v-col>
        <v-col :md="3" :cols="12">
          <MetadataStringVue
            v-model="newCourse.attendance"
            :label="`course_list._fields.attendance`"
            :tooltip="tooltip"
            :rules="rules"
            hide-details="auto"
            :validate-on="validateOn"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col>
          <v-btn
            @click="
              update();
              addCourse();
            "
          >
            Add
          </v-btn>
        </v-col>
      </v-row>
      <v-list v-if="courseList.value.length > 0" variant="outlined">
        <v-list-item
          v-for="course in courseList.value"
          :key="`${course.value[0].value};${course.value[2].value}`"
        >
        </v-list-item>
      </v-list>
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
  type WithValue,
  type MetadataString,
  type MetadataNumber,
  type MetadataTuple,
} from "@/utils/MetadataOperation";
import { DocumentType, type MetadataInput } from "@/model/generated/graphql";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import type { MetadataFilter } from "@/utils/MetadataFilter";
import MetadataStringVue from "../metadata/MetadataString.vue";
import MetadataNumberVue from "../metadata/MetadataNumber.vue";
import GenericMetadataForm from "@/composable/GenericMetadataForm.vue";
import { ref } from "vue";
import LectureSelection from "../form/LectureSelection.vue";
import ExaminerSelection from "../form/ExaminerSelection.vue";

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

const def = () => {
  return {
    course: {
      model: undefined,
      type: "String",
      value: "",
    } as WithValue<MetadataString> & { model?: string },
    instructor: {
      model: undefined,
      type: "String",
      value: "",
    } as WithValue<MetadataString> & { model?: string },
    year: {
      type: "Int",
      value: new Date().getFullYear(),
    } as WithValue<MetadataNumber>,
    attendance: {
      type: "String",
      value: "",
    } as WithValue<MetadataString>,
  };
};

const newCourse = ref(def());
type CourseListValue = Omit<MetadataTuple, "value"> & {
  value: [
    (typeof newCourse)["value"]["course"],
    (typeof newCourse)["value"]["instructor"],
    (typeof newCourse)["value"]["year"],
    (typeof newCourse)["value"]["attendance"],
  ];
};
type CourseList = Omit<WithValue<MList>, "value"> &
  MetadataInfo & { value: CourseListValue[] };

// Those unknown casts are necessary and sane.
// Enforcing the types CourseListValue and CourseList outside of this component will break eventually as the metadata is fetched from api dynamically.
const courseList = ref<CourseList>(
  props.metadata?.value
    ? (props.metadata as CourseList)
    : {
        type: "List",
        key: "course_list",
        value: (props.value as CourseListValue[]) ?? [],
        supportsComparison: false,
        optional: false,
      },
);
const addCourse = () => {
  const tuple: CourseListValue = {
    type: "Tuple",
    value: [
      newCourse.value.course,
      newCourse.value.instructor,
      newCourse.value.year,
      newCourse.value.attendance,
    ],
  };
  courseList.value.value.push(tuple);
  newCourse.value = def();
  emit("update:input", metadataToInput(courseList.value));
};
</script>
