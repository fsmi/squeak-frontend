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
          :items="$providers"
          :label="$t(`preferences.${address}.selectLabel`)"
          item-value="id"
          variant="outlined"
          clearable
          hide-spin-buttons
          hide-details
          min-width="200"
          @update:model-value="value = $event ?? undefined"
        >
          <template #selection="{ item }">
            {{ item.raw.id }}
          </template>
          <template #item="{ props: itemProps, item }">
            <v-list-item v-bind="itemProps" :title="item.raw.id"></v-list-item>
          </template>
        </v-select>
      </v-list-item-action>
    </template>
  </v-list-item>
</template>
<script setup lang="ts">
import { usePreferences } from "@/stores/preferences";
import { storeToRefs } from "pinia";
import { useAuth } from "@/stores/auth.js";

const $providers = storeToRefs(useAuth()).providers;

const address = "auth.defaultAuthProvider";
const value = storeToRefs(usePreferences())[`${address}.value`];
</script>
