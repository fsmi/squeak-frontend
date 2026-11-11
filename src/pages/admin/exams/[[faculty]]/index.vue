<template>
  <FilePreviewLayout>
    <RouteProvideFaculty
      preference-key="examRequest.defaultFaculty"
      redirect-on-error
      select-on-undefined
      :redirect-on-select-to="
        (faculty) => `/admin/exams/${useFaculties().byId[faculty].displayName}/`
      "
    >
      <template #prepend-header="{ faculty, updateFaculty }">
        <v-btn
          v-if="faculty !== undefined"
          :text="$t('examRequest.allFacultiesLink')"
          :prepend-icon="mdiChevronLeft"
          to="/admin/exams"
          :active="false"
          variant="text"
          @click="updateFaculty(undefined)"
        />
      </template>
      <template #append-header="{ faculty }">
        <v-spacer class="flex-grow-1" />
        <v-btn
          variant="text"
          :text="$t('examRequest.kanbanBoardLink')"
          :append-icon="mdiChevronRight"
          :to="`/admin/exams/${faculty ? `${useFaculties().byId[faculty].displayName}/` : ''}overview`"
        />
      </template>
      <template #default="{ faculty }">
        <ExamRequests :faculty="faculty" />
      </template>
    </RouteProvideFaculty>
  </FilePreviewLayout>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import ExamRequests from "@/components/exams/ExamRequests.vue";
import FilePreviewLayout from "@/layouts/FilePreviewLayout.vue";
import RouteProvideFaculty from "@/composable/RouteProvideFaculty.vue";
import { mdiChevronLeft, mdiChevronRight } from "@mdi/js";
import { useFaculties } from "@/stores/faculties";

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
