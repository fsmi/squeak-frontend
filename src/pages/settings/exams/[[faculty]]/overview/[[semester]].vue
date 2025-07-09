<template v-if="!isAwaiting">
  <DefaultLayout>
    <v-chip-group
      v-if="faculty === undefined || faculty === ''"
      v-model="selectedFaculty"
      color="primary"
    >
      <v-chip
        v-for="{ id, displayName } in useFaculties().data"
        :key="id"
        :text="displayName"
        :value="id"
      />
    </v-chip-group>
    <ExamRequestsKanbanBoard
      v-if="semester === ''"
      :faculty="selectedFaculty"
    />
    <ExamRequestsKanbanBoard
      v-else-if="isSemesterWithoutSpace(semester)"
      :semester="trimSpaceSemester(semester)"
      :faculty="selectedFaculty"
    />
  </DefaultLayout>
  <v-navigation-drawer
    class="pt-8"
    location="end"
    mobile-breakpoint="sm"
    :model-value="!mobile"
  >
    <template #prepend>
      <v-list-item class="text-h6">
        {{ $t("preferences._title") }}
      </v-list-item>
    </template>
    <v-list>
      <v-list-item
        v-for="sem in validSemesters().reverse()"
        :key="sem"
        link
        :to="`/settings/exams/overview/${sem}`"
        :title="sem"
        color="primary"
        :active="trimSpaceSemester(semester) === sem"
      />
    </v-list>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import DefaultLayout from "@/layouts/DefaultLayout.vue";
import ExamRequestsKanbanBoard from "@/components/exams/ExamRequestsKanbanBoard.vue";
import { useRoute, useRouter } from "vue-router";
import {
  isSemesterWithoutSpace,
  trimSpaceSemester,
  validSemesters,
} from "@/utils/Semester";
import { onMounted, ref } from "vue";
import { useDisplay } from "vuetify/lib/composables/display";
import { useFaculties } from "@/stores/faculties";
import type { Faculty } from "@/model/generated/graphql";

const { semester, faculty } = useRoute().params as {
  semester: string;
  faculty: string;
};
const { mobile } = useDisplay();
const $router = useRouter();

const isAwaiting = ref(true);
const selectedFaculty = ref<Faculty["id"]>();

onMounted(async () => {
  const match = await useFaculties()
    .finished.then(
      (faculties) =>
        faculty === "" ||
        faculty === undefined ||
        faculties.length === 0 ||
        faculties.find(
          ({ displayName }) =>
            displayName.toLocaleLowerCase() === faculty.toLocaleLowerCase(),
        ),
    )
    .catch(() => undefined);
  isAwaiting.value = false;
  if ((semester && !isSemesterWithoutSpace(semester)) || match === undefined) {
    $router.push("/error");
  }
  selectedFaculty.value =
    faculty === "" || match === true ? undefined : match?.id;
});

definePage({
  meta: {
    access: async () => {
      // This is currently a restriction of the unplug-vue-router package
      // This will be resolved as stated in https://github.com/posva/unplugin-vue-router/issues/231
      const permissions = (await import("@/model/generated/graphql"))
        .Permission;
      return [permissions.UpdateExamRequests];
    },
  },
});
</script>
