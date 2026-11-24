<template v-if="!isAwaiting">
  <DefaultLayout>
    <RouteProvideSemester redirect-on-error :required="false">
      <template #default="{ semester }">
        <RouteProvideFaculty
          v-model="selectedFaculty"
          preference-key="examRequest.defaultFaculty"
          redirect-on-error
          select-on-undefined
          :redirect-on-select-to="
            (faculty) =>
              `/admin/exams/${selectedFaculty ? useFaculties().byId[selectedFaculty].displayName + '/' : ''}overview/${semester ? trimSpaceSemester(semester) : ''}`
          "
        >
          <template #prepend-header="{ faculty }">
            <v-btn
              :text="$t('examRequest.kanban.backToOverviewLink')"
              :prepend-icon="mdiChevronLeft"
              :to="`/admin/exams/${faculty ? `${useFaculties().byId[faculty].displayName}/` : ''}`"
              :active="false"
              variant="text"
            />
          </template>
          <template #default="{ faculty }">
            <ExamRequestsKanbanBoard :semester="semester" :faculty="faculty" />
          </template>
        </RouteProvideFaculty>
      </template>
    </RouteProvideSemester>
  </DefaultLayout>
  <v-navigation-drawer
    class="pt-8"
    location="end"
    mobile-breakpoint="sm"
    :model-value="!mobile"
  >
    <template #prepend>
      <v-list-item class="text-h6">
        {{ $t("examRequest.kanban.navigation.title") }}
      </v-list-item>
    </template>
    <v-list>
      <v-list-item
        v-for="sem in validSemesters().reverse()"
        :key="sem"
        link
        :to="{
          path: `/admin/exams/${selectedFaculty ? useFaculties().byId[selectedFaculty].displayName + '/' : ''}overview/${trimSpaceSemester(sem)}`,
        }"
        :title="sem"
        color="primary"
        :active="addSpaceToSemester(params.semester) === sem"
        variant="flat"
      />
    </v-list>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import DefaultLayout from "@/layouts/DefaultLayout.vue";
import ExamRequestsKanbanBoard from "@/components/exams/ExamRequestsKanbanBoard.vue";
import { useRoute } from "vue-router";
import {
  trimSpaceSemester,
  addSpaceToSemester,
  validSemesters,
} from "@/utils/Semester";
import { computed, ref } from "vue";
import { useDisplay } from "vuetify/lib/composables/display";
import RouteProvideFaculty from "@/composable/RouteProvideFaculty.vue";
import RouteProvideSemester from "@/composable/RouteProvideSemester.vue";
import { mdiChevronLeft } from "@mdi/js";
import { useFaculties } from "@/stores/faculties";
import type { Faculty } from "@/model/generated/graphql";

const $route = useRoute();
const params = computed(
  () =>
    $route.params as {
      semester: string;
      faculty: string;
    },
);
const { mobile } = useDisplay();
const selectedFaculty = ref<Faculty["id"]>();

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
