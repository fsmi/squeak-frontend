<template>
  <v-text-field
    v-model="lectureFilter"
    :label="$t('settings.lectures.filterLabel')"
    clearable
  />
  <Table :items="filteredLectures">
    <template #header>
      <th>
        {{ $t("settings.lectures.lectureTable.verifiedColumnLabel") }}
      </th>
      <th>
        {{ $t("settings.lectures.lectureTable.displayNameColumnLabel") }}
      </th>
      <th>{{ $t("settings.lectures.lectureTable.facultyColumnLabel") }}</th>
      <th>{{ $t("settings.lectures.lectureTable.commentColumnLabel") }}</th>
      <th>{{ $t("settings.lectures.lectureTable.aliasesColumnLabel") }}</th>
      <th>
        <v-btn
          v-if="Permission.CreateData"
          class="mb-1"
          :icon="mdiPlaylistPlus"
          variant="elevated"
          elevation="2"
          @click="() => (isAdding = !isAdding)"
        />
      </th>
    </template>
    <template #items="{ items }">
      <tr v-if="isAdding">
        <td>
          <v-switch
            v-model="newLectureData.validated"
            hide-details
            density="compact"
          />
        </td>
        <td>
          <v-text-field
            v-model="newLectureData.data.name"
            hide-details
            density="compact"
          />
        </td>
        <td>
          <v-select
            v-model="newLectureData.data.facultyId"
            density="compact"
            hide-details
            single-line
            :items="faculties"
            item-value="id"
            item-title="displayName"
          />
        </td>
        <td>
          <v-text-field
            v-model="newLectureData.data.comment"
            hide-details
            density="compact"
          />
        </td>
        <td />
        <td>
          <v-btn :icon="mdiContentSave" variant="text" @click="addLecture" />
        </td>
      </tr>
      <LectureLine
        v-for="lecture in items"
        :key="lecture.id"
        :lecture-data="lecture"
        :faculties="faculties"
        @update:lecture-data="$lectures.update"
        @delete:lecture="$lectures.delete"
      />
    </template>
    <template #mobile="{ items }">
      <v-expansion-panels>
        <v-expansion-panel class="mb-4">
          <v-expansion-panel-title>
            {{ $t("settings.lectures.createLectureLabel") }}
            <template #actions="{ expanded }">
              <v-btn
                :icon="mdiPlus"
                variant="text"
                @click="() => addLecture()"
              />
              <v-btn
                class="animate"
                :icon="mdiChevronDown"
                :class="expanded ? 'rotate' : ''"
                variant="text"
              />
            </template>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <v-container>
              <v-row>
                <v-text-field
                  v-model="newLectureData.data.name"
                  :label="
                    $t('settings.lectures.lectureTable.displayNameColumnLabel')
                  "
                  item-value="id"
                  item-title="displayName"
                  variant="filled"
                  hide-details
                />
              </v-row>
              <v-row>
                <v-select
                  v-model="newLectureData.data.facultyId"
                  :label="
                    $t('settings.lectures.lectureTable.facultyColumnLabel')
                  "
                  hide-details
                  single-line
                  :items="faculties"
                  item-value="id"
                  item-title="displayName"
                />
              </v-row>
              <v-row>
                <v-text-field
                  v-model="newLectureData.data.comment"
                  :label="
                    $t('settings.lectures.lectureTable.commentColumnLabel')
                  "
                  hide-details
                />
              </v-row>
              <v-row>
                <v-checkbox
                  v-model="newLectureData.validated"
                  :label="
                    $t('settings.lectures.lectureTable.verifiedColumnLabel')
                  "
                  hide-details
                />
              </v-row>
            </v-container>
          </v-expansion-panel-text>
        </v-expansion-panel>
        <LectureLine
          v-for="lecture in items"
          :key="lecture.id"
          mobile
          :lecture-data="lecture"
          :faculties="faculties"
          @update:lecture-data="$lectures.update"
          @delete:lecture="$lectures.delete"
        />
      </v-expansion-panels>
    </template>
  </Table>
</template>

<script setup lang="ts">
import {
  mdiChevronDown,
  mdiContentSave,
  mdiPlaylistPlus,
  mdiPlus,
} from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { computed, ref } from "vue";
import LectureLine from "@/components/lectureOverview/lectureLine.vue";
import { graphql } from "@/model/generated";
import { Permission, type Faculty } from "@/model/generated/graphql";
import { useToasts } from "@/stores/toasts";
import Table from "../table/Table.vue";
import { storeToRefs } from "pinia";
import { useLectures } from "@/stores/lectures";
import clone from "nanoclone";
import { useI18n } from "vue-i18n";

const $toast = useToasts();
const lectureFilter = ref<string>("");
const $lectures = useLectures();
const lectures = storeToRefs($lectures).data;
const faculties = ref<Faculty[]>([]);
const $t = useI18n().t;
useQuery(
  graphql(`
    query lectures {
      lectures(validated: null) {
        displayName
        id
        aliases
        comment
        faculty {
          displayName
          id
        }
        validated
      }
      faculties {
        displayName
        id
      }
    }
  `),
  {},
  {
    prefetch: false,
  },
).onResult((result) => {
  // lectures.value = [...(result.data?.lectures || [])];
  faculties.value = [...(result.data?.faculties || [])];
});

const isAdding = $lectures.isAdding;
const addLecture = () => {
  if (!newLectureData.value.data.facultyId) {
    $toast.error($t("settings.lectures.noFacultyErrorToast"));
    return;
  }
  if (!newLectureData.value.data.name) {
    $toast.error($t("settings.lectures.noNameErrorToast"));
    return;
  }
  $lectures.create(newLectureData.value);
  newLectureData.value = JSON.parse(JSON.stringify(defaultLectureDate));
};

const defaultLectureDate = {
  data: {
    comment: "",
    facultyId: "",
    name: "",
  },
  validated: false,
};
const newLectureData = ref<{
  data: {
    comment: string;
    facultyId: string;
    name: string;
  };
  validated: boolean;
}>(clone(defaultLectureDate));
const filteredLectures = computed(
  () =>
    lectures.value.filter((le) =>
      `${le.displayName}, ${le.comment}, ${le.aliases.join(", ")}, ${
        faculties.value.find((fac) => fac.id == le.faculty.id)?.displayName ??
        ""
      }`
        .toLowerCase()
        .includes(lectureFilter.value.toLowerCase()),
    ) || [],
);
</script>
