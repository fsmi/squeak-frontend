<template>
  <v-tooltip v-bind="$attrs">
    <template #activator="{ props }">
      <v-icon :icon="UploadStateToIcon[uploadState]" v-bind="props" />
    </template>
    <span>{{ $t(UploadStateToLocalizationId[uploadState]) }}</span>
  </v-tooltip>
</template>

<script setup lang="ts">
import { UploadState } from "@/model/generated/graphql";
import {
  UploadStateToIcon,
  UploadStateToLocalizationId,
} from "@/utils/UploadState";
defineProps<{ uploadState: UploadState }>();
</script>
