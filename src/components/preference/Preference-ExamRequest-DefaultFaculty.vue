<template>
  <v-list-item>
    <v-list-item-title :id="address" class="anchor font-weight-medium">
      {{ $t(`preferences.${address}._title`) }}
    </v-list-item-title>
    <v-list-item-subtitle>
      {{ $t(`preferences.${address}._description`) }}
    </v-list-item-subtitle>
    <template #append>
      <v-list-item-action>
        <FacultySelection
          v-model="value"
          :label="$t('form.createUnvalidatedLecture.faculty')"
          variant="outlined"
          tabindex="3"
          density="compact"
          hide-spin-buttons
          hide-details
          clearable
          min-width="5em"
          :prepend-inner-icon="undefined"
          @update:model-value="
            if ($event === null) {
              value = undefined;
            }
          "
        />
      </v-list-item-action>
    </template>
  </v-list-item>
</template>
<script setup lang="ts">
import { usePreferences } from "@/stores/preferences";
import FacultySelection from "../form/FacultySelection.vue";
import { storeToRefs } from "pinia";

const address = "examRequest.defaultFaculty";
const $preferences = storeToRefs(usePreferences());
const value = $preferences[`${address}.value`];
</script>
