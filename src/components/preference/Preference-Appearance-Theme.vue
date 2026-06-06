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
          :items="themes"
          hide-spin-buttons
          hide-details
          @update:model-value="$theme.change($event)"
        >
          <template #item="{ props, item }">
            <v-list-item
              v-bind="props"
              :prepend-icon="item.raw.icon"
            ></v-list-item>
          </template>
        </v-select>
      </v-list-item-action>
    </template>
  </v-list-item>
</template>
<script setup lang="ts">
import { usePreferences } from "@/stores/preferences";
import { mdiLaptop, mdiWeatherNight, mdiWeatherSunny } from "@mdi/js";
import { storeToRefs } from "pinia";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTheme } from "vuetify/lib/composables/theme";
const $preferences = usePreferences();
const $theme = useTheme();
const { t: $t } = useI18n();

const themes = computed(() => {
  const themeKeys = Object.keys($theme.computedThemes.value).sort();
  const options = themeKeys.map((theme) => ({
    title: $t(`preferences.appearance.theme._entries.${theme}`),
    value: theme,
    icon: $theme.computedThemes.value[theme].dark
      ? mdiWeatherNight
      : mdiWeatherSunny,
  }));

  options.push({
    title: $t(`preferences.appearance.theme._entries.system`),
    value: "system",
    icon: mdiLaptop,
  });

  return options;
});

const address = "appearance.theme";
const value = storeToRefs($preferences)[`${address}.value`];
</script>
