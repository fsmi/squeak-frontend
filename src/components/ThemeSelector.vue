<template>
  <v-menu
    submenu
    :open-on-focus="openOnFocus"
    :open-on-hover="openOnHover"
    :open-on-click="openOnClick"
  >
    <template #activator="{ props, isActive }">
      <slot name="activator" :props="props" :is-active="isActive" />
    </template>
    <v-list>
      <v-list-item
        v-for="(item, key) in themes"
        :key="key"
        :prepend-icon="item.icon"
        :title="item.title"
        :active="highlight && item.value == value"
        @click="
          value = item.value;
          $theme.change(item.value);
        "
      />
    </v-list>
  </v-menu>
</template>

<script lang="ts" setup>
import { usePreferences } from "@/stores/preferences";
import { mdiLaptop, mdiWeatherNight, mdiWeatherSunny } from "@mdi/js";
import { storeToRefs } from "pinia";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useTheme } from "vuetify/lib/composables/theme";
const $theme = useTheme();
const $preferences = usePreferences();
const value = storeToRefs($preferences)["appearance.theme.value"];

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
defineProps<{
  submenu?: boolean;
  openOnFocus?: boolean;
  openOnHover?: boolean;
  openOnClick?: boolean;
  highlight?: boolean;
}>();
</script>

<style></style>
