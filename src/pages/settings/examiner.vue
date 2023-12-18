<template>
  <NuxtLayout>
    <ExaminerAdministration />
  </NuxtLayout>
</template>

<script setup lang="ts">
import ExaminerAdministration from "@/components/examinerOverview/ExaminerAdministration.vue";
import { Permission } from "@/model/generated/graphql";

definePageMeta({
  access: [Permission.UpdateData],
});
</script>
