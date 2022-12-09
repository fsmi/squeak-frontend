<template>
  <div>
    <v-text-field v-model="lectureFilter" label="Vorlesung Filter" clearable />
    <v-table>
      <thead>
        <tr>
          <th class="text-left">
            <v-btn
              :icon="mdiPlaylistPlus"
              @click="() => (isAdding = !isAdding)"
            />
          </th>
          <th class="text-left">Verifiziert</th>
          <th class="text-left">Angezeigter Name</th>
          <th class="text-left">Fakultät</th>
          <th class="text-left">Kommentar</th>
          <th class="text-left">Aliasse</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="isAdding">
          <td>
            <v-btn :icon="mdiPlus" @click="addLecture" />
          </td>
          <td>
            <v-checkbox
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
              v-model="newLectureData.data.faculty"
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
          <td>
            <v-text-field
              v-model="newLectureData.aliases"
              hide-details
              density="compact"
            />
          </td>
        </tr>
        <LectureLine
          v-for="(lecture, index) in filteredLectures"
          :key="index"
          :lecture-data="lecture"
          :faculties="faculties"
          :index="index + 1"
          @update:lecture-data="updateLecture"
        />
      </tbody>
    </v-table>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { mdiPlus, mdiPlaylistPlus } from "@mdi/js";
import { useNuxtApp } from "#app";
import LectureLine from "~/components/lectureOverview/lectureLine.vue";
import { graphql } from "~/gql/generated";

const { $toast } = useNuxtApp();
const lectureFilter = ref<string>("");
const { result } = useQuery(
  graphql(`
    query lectures {
      lectures(validated: null) {
        displayName
        id
        aliases
        comment
        faculty {
          id
        }
        validated
      }
      faculties {
        displayName
        id
      }
    }
  `)
);

const addLecture = () => {
  if (!newLectureData.value.data.faculty) {
    $toast.error("Gib eine Fakultät an");
    return;
  }
  if (!newLectureData.value.data.name) {
    $toast.error("Gib einen Namen an");
    return;
  }
  mutate(newLectureData.value);
};

const { mutate, onDone } = useMutation(
  graphql(`
    mutation createLecture($data: LectureInput!, $validated: Boolean!) {
      createLecture(data: $data, validated: $validated) {
        __typename
        ... on Lecture {
          displayName
          id
          aliases
          comment
          faculty {
            id
          }
          validated
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `)
);
onDone((result) => {
  const data = result.data.createLecture;
  if (data.__typename === "Lecture") {
    lectures.value.push(data);
    newLectureData.value = JSON.parse(JSON.stringify(defaultLectureDate));
    $toast.success('Vorlesung "' + data.displayName + '" hinzugefügt');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});
const isAdding = ref<boolean>(false);
const defaultLectureDate = {
  data: {
    comment: "",
    faculty: "",
    name: "",
  },
  validated: false,
};
const newLectureData = ref<{
  data: {
    comment: string;
    faculty: string;
    name: string;
  };
  validated: boolean;
}>(JSON.parse(JSON.stringify(defaultLectureDate)));
const lectures = computed(() => result.value?.lectures || []);
const faculties = computed(() => result.value?.faculties || []);
const filteredLectures = computed(
  () =>
    lectures.value.filter((le) =>
      le.displayName.toLowerCase().includes(lectureFilter.value.toLowerCase())
    ) || []
);
const updateLecture = (lecture) => {
  lectures.value[lectures.value.map((le) => le.id).indexOf(lecture.id)] =
    lecture;
};
</script>
