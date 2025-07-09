<template>
  <slot :semester="semester" />
</template>
<script setup lang="ts" generic="K extends KeysOfType<Semester>">
import { usePreferences, type KeysOfType } from "@/stores/preferences";
import {
  addSpaceToSemester,
  isSemesterWithoutSpace,
  type Semester,
} from "@/utils/Semester";
import { computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";

const {
  preferenceKey = undefined,
  redirectOnError = false,
  def = undefined,
  required = true,
} = defineProps<{
  preferenceKey?: K | null;
  redirectOnError?: boolean;
  def?: Semester;
  required?: boolean;
}>();

const $route = useRoute();
const $preferences = usePreferences();
const params = computed(
  () =>
    $route.params as {
      semester: string;
    },
);
const $router = useRouter();

const semester = computed(() => {
  if (
    preferenceKey !== null &&
    preferenceKey !== undefined &&
    $preferences[`${preferenceKey}.value`] !== undefined
  ) {
    return $preferences[`${preferenceKey}.value`];
  }
  if (params.value.semester && isSemesterWithoutSpace(params.value.semester)) {
    return addSpaceToSemester(params.value.semester);
  }
  return def;
});

onMounted(() => {
  if (redirectOnError && !semester.value && required) {
    $router.push("/error");
  }
});
</script>
