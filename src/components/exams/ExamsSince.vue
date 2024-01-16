<template>
  {{ semester }}
</template>
<script setup lang="ts">
import type {Semester} from "@/utils/Semester";

defineProps<{
  semester: Semester
}>();
</script>