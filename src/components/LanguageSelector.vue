<template>
  <v-menu
    submenu
    :open-on-focus="openOnFocus"
    :open-on-hover="openOnHover"
    :open-on-click="openOnClick"
  >
    <template #activator="{ props, isActive }">
      <slot name="activator" :props="props" :is-active="isActive">
        <v-btn v-bind="props" :aria-label="$t('navbar.languageSelectorLabel')">
          <span>{{ Language[language as LanguageKeys].icon }}</span>
          <v-icon
            end
            :icon="mdiChevronDown"
            class="animate"
            :class="{ rotate: isActive }"
          />
        </v-btn>
      </slot>
    </template>
    <v-list>
      <v-list-item
        v-for="[code, data] in Object.entries(Language)"
        :key="code"
        :active="highlight && language == code"
        @click="
          language = code;
          value = code;
        "
      >
        <template #prepend>
          {{ data.icon }}
        </template>
        <v-list-item-title class="ps-4">
          {{ data.translation }}
        </v-list-item-title>
      </v-list-item>
    </v-list>
  </v-menu>
</template>

<script lang="ts" setup>
import { mdiChevronDown } from "@mdi/js";
import { useI18n } from "vue-i18n";
import { Language, type LanguageKeys } from "@/utils/Locale";
import { storeToRefs } from "pinia";
import { usePreferences } from "@/stores/preferences";
const { locale: defaultLocale } = useI18n();
const $preferences = usePreferences();
const value = storeToRefs($preferences)["appearance.language.value"];

const language = defaultLocale;
defineProps<{
  submenu?: boolean;
  openOnFocus?: boolean;
  openOnHover?: boolean;
  openOnClick?: boolean;
  highlight?: boolean;
}>();
</script>

<style></style>
