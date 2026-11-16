<template>
  <v-input
    v-model="courseList.value"
    :rules="props.rules"
    :readonly="props.readonly"
    :hide-details="props.hideDetails"
  >
    <template #default="{ isValid, isPristine, validate }">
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
          <v-alert
            v-if="!isValid.value && !isPristine.value"
            :cols="12"
            class="my-6"
            variant="tonal"
            type="error"
            :text="$t(`metadata.${courseList.key}._notSpecifiedError`)"
          />
          <v-row v-if="!displayOnly && !readonly">
            <v-col :md="6" :cols="12">
              <MetadataStringVue
                v-model="newCourse.course"
                :label="`course_list._fields.courses`"
                :tooltip="tooltip"
                :validate-on="validateOn"
              >
                <template #default="{ update: _update, texts }">
                  <LectureSelection
                    v-model="newCourse.course.model"
                    variant="outlined"
                    :density="density"
                    hide-details="auto"
                    :label="texts?.label"
                    create-unvalidated
                    @update:lectures="_update($event?.displayName)"
                  />
                </template>
              </MetadataStringVue>
            </v-col>
            <v-col :md="6" :cols="12">
              <MetadataStringVue
                v-model="newCourse.instructor"
                :label="`course_list._fields.instructors`"
                :tooltip="tooltip"
                :validate-on="validateOn"
              >
                <template #default="{ update: _update, texts }">
                  <ExaminerSelection
                    v-model="newCourse.instructor.model"
                    variant="outlined"
                    hide-details="auto"
                    :label="texts?.label"
                    create-unvalidated
                    :density="density"
                    @update:examiners="_update($event?.displayName)"
                  />
                </template>
              </MetadataStringVue>
            </v-col>
            <v-col :md="6" :cols="12">
              <MetadataNumberVue
                v-model="newCourse.year"
                :label="`course_list._fields.year`"
                :tooltip="tooltip"
                hide-details="auto"
                :density="density"
                :validate-on="validateOn"
              />
            </v-col>
            <v-col :md="6" :cols="12">
              <!-- @vue-expect-error TODO: Fix this generic bound sometimes in the future. -->
              <MetadataStringVue
                v-model="newCourse.attendance"
                :label="`course_list._fields.attendance`"
                :items="attendanceItems"
                :tooltip="tooltip"
                :density="density"
                hide-details="auto"
                :validate-on="validateOn"
              />
            </v-col>
            <v-col v-if="multiple" :cols="12">
              <v-btn
                variant="flat"
                color="secondary"
                width="100%"
                density="default"
                :disabled="
                  newCourse.attendance.value.trim() === '' ||
                  newCourse.instructor.value.trim() === '' ||
                  newCourse.course.value.trim() === ''
                "
                @click="
                  update();
                  addCourse();
                  validate();
                "
              >
                {{ $t("metadata.course_list.add") }}
              </v-btn>
            </v-col>
          </v-row>
          <v-list
            v-if="multiple && courseList.value.length > 0"
            variant="outlined"
          >
            <v-list-item
              v-for="(course, index) in courseList.value"
              :key="`${course.value[0].value};${course.value[2].value}`"
              :disabled="displayOnly || disabled"
              :readonly="readonly"
            >
              <template #title>
                {{
                  `${course.value[2].value} &centerdot; ${course.value[0].value} &centerdot; ${course.value[1].value}`
                }}
              </template>
              <template #subtitle>
                {{
                  `${$t("metadata.course_list._fields.attendance.label")}: ${
                    // If we supply the values and only display the entries given by the backend, we already retrieved the attendance as string and not as key for translations
                    // TODO: This should be removed in the future iff the backend has changed the type of the metadata.
                    $t(
                      displayOnly
                        ? course.value[3].value
                        : `metadata.course_list._fields.attendance.values.${course.value[3].value}`,
                    )
                  }`
                }}
              </template>
              <template #append>
                <v-list-item-action>
                  <v-btn
                    v-if="!displayOnly && !readonly"
                    :disabled="disabled"
                    variant="flat"
                    :icon="mdiClose"
                    @click="
                      courseList.value = courseList.value.filter(
                        (_, i) => i != index,
                      );
                      validate();
                    "
                  />
                </v-list-item-action>
              </template>
            </v-list-item>
          </v-list>
        </template>
      </GenericMetadataForm>
    </template>
  </v-input>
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
import {
  DocumentType,
  type Examiner,
  type Lecture,
  type MetadataInput,
} from "@/model/generated/graphql";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import MetadataStringVue from "../metadata/MetadataString.vue";
import MetadataNumberVue from "../metadata/MetadataNumber.vue";
import GenericMetadataForm from "@/composable/GenericMetadataForm.vue";
import { ref, watch, watchEffect } from "vue";
import LectureSelection from "../form/LectureSelection.vue";
import ExaminerSelection from "../form/ExaminerSelection.vue";
import { mdiClose } from "@mdi/js";
import { useI18n } from "vue-i18n";
import { computed } from "vue";

const props = defineProps<
  {
    metadata?: WithValue<MList> & MetadataInfo;
    value?: WithValue<InnerMetadata>[];
    filtering?: {
      operation: FilterOperation;
      type: DocumentType;
    };
    multiple?: boolean;
    data?: {
      course?: Pick<Lecture, "id" | "displayName">;
      instructor?: Pick<Examiner, "id" | "displayName">;
      year?: number;
    };
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items">
>();
const emit = defineEmits<{
  (e: "update:input", v: MetadataInput): void;
  (e: "update:metadata", v: WithValue<MList & MetadataInfo>): void;
  (e: "update:clear"): void;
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
watch(props, () => {
  if (props.data) {
    const index = courseList.value.value.findIndex(
      ({ value }) =>
        value[0].model === props.data?.course &&
        value[1].model === props.data?.instructor &&
        value[2].value === props.data?.year,
    );
    if (index < 1) {
      if (props.data.course) {
        newCourse.value.course.model = props.data.course.id;
        newCourse.value.course.value = props.data.course.displayName;
      }
      if (props.data.instructor) {
        newCourse.value.instructor.model = props.data.instructor.id;
        newCourse.value.instructor.value = props.data.instructor.displayName;
      }
      newCourse.value.year.value = props.data.year ?? new Date().getFullYear();
    }
  }
});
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
watchEffect(() => {
  courseList.value = props.metadata?.value
    ? (props.metadata as CourseList)
    : {
        type: "List",
        key: "course_list",
        value: (props.value as CourseListValue[]) ?? [],
        supportsComparison: false,
        optional: false,
      };
});

watch(
  newCourse,
  () => {
    if (
      !props.multiple &&
      newCourse.value.attendance.value !== undefined &&
      newCourse.value.course.model !== undefined &&
      newCourse.value.instructor.model !== undefined &&
      newCourse.value.year.value !== undefined
    ) {
      courseList.value.value = [
        {
          type: "Tuple",
          value: [
            newCourse.value.course,
            newCourse.value.instructor,
            newCourse.value.year,
            newCourse.value.attendance,
          ],
        },
      ];
      emit("update:metadata", courseList.value);
    }
  },
  { deep: true },
);

// Remove all invalid entries
courseList.value.value = courseList.value.value.filter((elem) => {
  return (
    elem.value[0].value &&
    elem.value[1].value &&
    elem.value[2].value &&
    elem.value[3].value
  );
});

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
  const courses = {
    ...courseList.value,
    value: courseList.value.value.map((course) => ({
      ...course,
      value: [
        course.value[0],
        course.value[1],
        course.value[2],
        {
          ...course.value[3],
          value: $t(
            `metadata.course_list._fields.attendance.values.${course.value[3].value}`,
          ),
        },
      ],
    })),
  };
  emit("update:metadata", courses);
  emit(
    "update:input",
    // Transform the attendancy key to the localized value
    metadataToInput(courses),
  );
};

const { t: $t } = useI18n();

// Computed ensures that a language switch recompute the items
const attendanceItems = computed(() =>
  ["never", "sometimes", "often", "always"].flatMap((item) => ({
    value: item,
    title: $t(`metadata.course_list._fields.attendance.values.${item}`),
  })),
);
</script>
