<template>
  <v-list-item :disabled="!enabled">
    <v-list-item-title :id="address" class="anchor font-weight-medium">
      {{ $t(`preferences.${address}._title`) }}
    </v-list-item-title>
    <v-list-item-subtitle>
      {{ $t(`preferences.${address}._description`) }}
    </v-list-item-subtitle>
    <template #append>
      <v-list-item-action>
        <v-switch
          v-if="typeof value === 'boolean'"
          v-model="value"
          :disabled="!enabled"
          hide-details
          color="inverse-primary"
          @update:model-value="
            if ($event !== null) {
              value = $event;
            }
          "
        />
        <v-text-field
          v-else-if="typeof value === 'number'"
          :model-value="value"
          type="number"
          step="0.1"
          hide-spin-buttons
          hide-details
          :disabled="!enabled"
          @update:model-value="
            if ($event !== null) {
              value = $event;
            }
          "
        />
        <v-text-field
          v-else
          :model-value="value"
          hide-details
          :disabled="!enabled"
          @update:model-value="
            if ($event !== null) {
              value = $event;
            }
          "
        />
      </v-list-item-action>
    </template>
  </v-list-item>
</template>
<script setup lang="ts">
import { usePreferences, type PreferenceKeys } from "@/stores/preferences";
import { storeToRefs } from "pinia";
const $preferences = storeToRefs(usePreferences());
const props = defineProps<{
  address: PreferenceKeys;
}>();
const value = $preferences[`${props.address}.value`];
const enabled = $preferences[`${props.address}.enabled`];
</script>
