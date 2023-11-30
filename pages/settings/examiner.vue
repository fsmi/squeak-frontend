<template>
  <NuxtLayout>
    <ExaminerAdministration />
  </NuxtLayout>
</template>

<script setup lang="ts">
import { Permission } from "~/model/generated/graphql";
import ExaminerAdministration from "~/components/examinerOverview/ExaminerAdministration.vue";

definePageMeta({
  access: [Permission.UpdateData],
});

</script>
