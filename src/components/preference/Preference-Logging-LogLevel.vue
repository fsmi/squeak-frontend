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
        <v-select
          v-model="value"
          type="number"
          :items="['info', 'debug', 'error', 'warn']"
          hide-spin-buttons
          hide-details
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
import { usePreferences } from "@/stores/preferences";
import { storeToRefs } from "pinia";
const $preferences = usePreferences();

const address = "logging.logLevel";
const value = storeToRefs($preferences)[`${address}.value`];
</script>
