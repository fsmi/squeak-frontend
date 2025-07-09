<template>
  <FilePreviewLayout>
    <RouteProvideFaculty
      preference-key="examRequest.defaultFaculty"
      redirect-on-error
      select-on-undefined
    >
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
