<template>
  <v-tooltip v-bind="$attrs">
    <template #activator="{ props }">
      <v-chip
        :prepend-icon="SolutionTypeToIcon[solution]"
        v-bind="{ ...props, ...$attrs }"
        size="small"
        density="comfortable"
      >
        {{ $t(SolutionTypeToLocalizationId[solution]) }}
      </v-chip>
    </template>
    <span>{{ $t(SolutionTypeToLocalizationId[solution]) }}</span>
  </v-tooltip>
</template>

<script setup lang="ts">
import { SolutionType } from "@/model/generated/graphql";
import {
  SolutionTypeToIcon,
  SolutionTypeToLocalizationId,
} from "@/utils/SolutionType";

defineProps<{ solution: SolutionType }>();
</script>
