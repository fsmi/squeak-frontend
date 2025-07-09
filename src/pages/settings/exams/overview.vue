<template>
  <DefaultLayout>
    <ExamRequestsKanbanBoard />
  </DefaultLayout>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import DefaultLayout from "@/layouts/DefaultLayout.vue";
import ExamRequestsKanbanBoard from "@/components/exams/ExamRequestsKanbanBoard.vue";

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
