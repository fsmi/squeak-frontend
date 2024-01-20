<template>
  <DefaultLayout>
    <ExamRequestOverview :exam-requests="examRequests" />
  </DefaultLayout>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import DefaultLayout from "@/layouts/DefaultLayout.vue";
import {
  semesterComparator,
  type Semester,
  formatSemester,
} from "@/utils/Semester";
import { useRoute } from "vue-router";
import ExamRequestOverview from "@/components/exams/create/ExamRequestOverview.vue";
import { useExamRequests } from "@/stores/examRequests";
import { computed } from "vue";

const semester = formatSemester(
  (
    useRoute().params as Record<"semester", Semester>
  ).semester.toLocaleUpperCase(),
);
const $examRequests = useExamRequests();
const examRequests = computed(() =>
  $examRequests.data
    .filter(
      ({ document }) => semesterComparator(document.semester, semester) > 0,
    )
    .sort(({ document: { semester: a } }, { document: { semester: b } }) =>
      semesterComparator(a, b),
    ),
);

definePage({
  meta: {
    access: async () => {
      // This is currently a restriction of the unplug-vue-router package
      // This will be resolved as stated in https://github.com/posva/unplugin-vue-router/issues/231
      const permissions = (await import("@/model/generated/graphql"))
        .Permission;
      return [permissions.CreateUploads];
    },
  },
});
</script>
