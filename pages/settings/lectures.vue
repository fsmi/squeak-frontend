<template>
  <NuxtLayout>
    <LectureAdministration />
  </NuxtLayout>
</template>

<script setup lang="ts">
import LectureAdministration from "~/components/lectureOverview/LectureAdministration.vue";
import { Permission } from "~/model/generated/graphql";

definePageMeta({
  access: [Permission.UpdateData],
});
</script>
