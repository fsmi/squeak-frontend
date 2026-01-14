<template>
  <v-container class="pa-0 ma-0">
    <v-row>
      <v-col
        hide-actions
        class="d-flex flex-column align-center"
        style="gap: 5px"
      >
        <v-expand-transition>
          <v-card v-if="isExpanded" elevation="0" class="w-100">
            <slot />
          </v-card>
        </v-expand-transition>
        <div class="w-100 d-flex" @click="isExpanded = !isExpanded">
          <v-btn
            class="m-auto w-100 d-flex"
            density="comfortable"
            variant="flat"
          >
            <span class="me-4">{{ title }}</span>
            <v-icon :icon="isExpanded ? mdiChevronUp : mdiChevronDown" />
          </v-btn>
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { mdiChevronDown, mdiChevronUp } from "@mdi/js";
import { ref } from "vue";

defineProps<{
  title: string;
}>();

const isExpanded = ref(false);
</script>
