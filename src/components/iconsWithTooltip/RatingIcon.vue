<template>
  <v-tooltip v-bind="$attrs">
    <template #activator="{ props }">
      <v-icon
        :icon="RatingToIcon[rating]"
        :color="RatingToColor[rating]"
        v-bind="props"
      />
    </template>
    <span>{{ $t(RatingToLocalizationId[rating]) }}</span>
  </v-tooltip>
</template>

<script setup lang="ts">
import { Rating } from "@/model/generated/graphql";
import {
  RatingToColor,
  RatingToIcon,
  RatingToLocalizationId,
} from "@/utils/Rating";
defineProps<{ rating: Rating }>();
</script>
