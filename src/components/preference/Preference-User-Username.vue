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
          :items="['username', 'firstName', 'fullName']"
          hide-spin-buttons
          hide-details
          @update:model-value="
            if ($event !== null) {
              value = $event;
            }
          "
        >
          <template #selection="{ item }">
            {{ $t(`preferences.${address}._values.${item.value}`) }}
          </template>
          <template #item="{ props: itemProps, item }">
            <v-list-item
              v-bind="itemProps"
              :title="$t(`preferences.${address}._values.${item.value}`)"
            ></v-list-item>
          </template>
        </v-select>
      </v-list-item-action>
    </template>
  </v-list-item>
</template>
<script setup lang="ts">
import { usePreferences } from "@/stores/preferences";
import { storeToRefs } from "pinia";
const $preferences = usePreferences();

const address = "user.username";
const value = storeToRefs($preferences)[`${address}.value`];
</script>
