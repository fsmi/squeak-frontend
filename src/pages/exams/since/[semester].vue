<template>
<DefaultLayout>
  <ExamsSince :semester="toUpper(($route.params as Record<'semester', Semester>).semester)"/>
</DefaultLayout>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import DefaultLayout from "@/layouts/DefaultLayout.vue";
import ExamsSince from "@/components/exams/ExamsSince.vue";
import type { Semester } from "@/utils/Semester";

function toUpper(semester: Semester): Semester {
  return semester.toLocaleUpperCase() as Semester
}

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