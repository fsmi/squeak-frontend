<template>
  <v-list-item>
    <v-list-item-title :id="address" class="anchor">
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
          :disabled="false"
          @update:model-value="
            ($event) => {
              if ($event !== null) {
                $preferences.setPreference(address, $event);
                value = $event;
              }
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
          @update:model-value="
            ($event) => {
              if ($event !== null) {
                $preferences.setPreference(address, $event);
                value = $event;
              }
            }
          "
        />
        <v-text-field
          v-else
          :model-value="value"
          hide-details
          @update:model-value="
            ($event) => {
              if ($event !== null) {
                $preferences.setPreference(address, $event);
                value = $event;
              }
            }
          "
        />
      </v-list-item-action>
    </template>
  </v-list-item>
</template>
<script setup lang="ts">
import { usePreferences, type PreferenceKeys } from "@/stores/preferences";
import { ref } from "vue";
const $preferences = usePreferences();

const props = defineProps<{
  address: PreferenceKeys;
}>();
const value = ref($preferences.getPreference(props.address));
</script>
