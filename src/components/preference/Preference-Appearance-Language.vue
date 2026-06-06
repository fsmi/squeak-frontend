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
          :items="items"
          hide-spin-buttons
          hide-details
          item-value="key"
          @update:model-value="$i18n.locale.value = $event"
        >
          <template #item="{ props: itemProps, item }">
            <v-list-item v-bind="itemProps" :title="item.raw.translation">
              <template #prepend>
                <div class="pe-4">
                  {{ item.raw.icon }}
                </div>
              </template>
            </v-list-item>
          </template>
          <template #selection="{ item }">
            {{ item.raw.icon }}
            {{ item.raw.translation }}
          </template>
        </v-select>
      </v-list-item-action>
    </template>
  </v-list-item>
</template>
<script setup lang="ts">
import { usePreferences } from "@/stores/preferences";
import { storeToRefs } from "pinia";
import { useI18n } from "vue-i18n";
import { Language } from "@/utils/Locale";
const $preferences = usePreferences();
const $i18n = useI18n();

const address = "appearance.language";
const value = storeToRefs($preferences)[`${address}.value`];

const items = Object.entries(Language).map((x) => ({ key: x[0], ...x[1] }));
</script>
