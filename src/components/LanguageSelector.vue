<template>
  <v-menu>
    <template #activator="{ props, isActive }">
      <v-btn v-bind="props" :aria-label="$t('navbar.languageSelectorLabel')">
        <span>{{ Language[language].icon }}</span>
        <v-icon
          end
          :icon="mdiChevronDown"
          class="animate"
          :class="{ rotate: isActive }"
        />
      </v-btn>
    </template>
    <v-list>
      <v-list-item
        v-for="[code, data] in Object.entries(Language)"
        :key="code"
        @click="language = code"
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
import { Language } from "@/utils/Locale";
import { useLocalStorage } from "@vueuse/core";
const { locale: defaultLocale } = useI18n();

const language = useLocalStorage("language", defaultLocale);
</script>

<style></style>
