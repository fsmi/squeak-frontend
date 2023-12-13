<template>
  <v-menu>
    <template #activator="{ props, isActive }">
      <v-btn v-bind="props" :aria-label="$t('navbar.languageSelectorLabel')">
        <span>{{ Language[locale].icon }}</span>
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
        :to="switchLocalePath(code)"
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

const switchLocalePath = useSwitchLocalePath();
const { locale } = useI18n();
console.log(locale, Language[locale.value]);
</script>

<style></style>
