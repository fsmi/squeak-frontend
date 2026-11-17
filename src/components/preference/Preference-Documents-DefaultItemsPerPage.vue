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
          :model-value="value"
          type="number"
          :items="[10, 25, 50, 100]"
          hide-spin-buttons
          hide-details
          @update:model-value="
            if ($event !== null) {
              $preferences.set(address, $event);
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
import { ref } from "vue";
const $preferences = usePreferences();

const address = "documents.defaultItemsPerPage";
const value = ref($preferences.get(address, 10));
</script>
