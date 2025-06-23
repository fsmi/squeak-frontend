<template>
  <v-container>
    <v-row>
      <v-col md="8" class="mx-auto">
        <v-card
          v-for="[top, item] in $preferences.flattenedCategoriesOrdering"
          :key="top"
        >
          <v-card-title>
            <span :id="top" class="anchor">{{
              $t(`preferences.${top}._title`)
            }}</span>
          </v-card-title>
          <template v-if="typeof item === 'object'">
            <component
              :is="
                components[
                  `${formatPreference(top)}-${formatPreference(group)}`
                ] ?? DefaultPreference
              "
              v-for="group in item"
              :key="`${top}.${group}`"
              :address="`${top}.${group}`"
            />
          </template>
          <component
            :is="components[`${formatPreference(top)}}`] ?? DefaultPreference"
            v-else
            :address="top"
          />
        </v-card>
      </v-col>
    </v-row>
  </v-container>
  <!-- TODO: Highlight the top-most visible setting in the view area -->
  <v-navigation-drawer
    permanent
    class="pt-8"
    location="end"
    mobile-breakpoint="sm"
    :model-value="!mobile"
  >
    <template #prepend>
      <v-list-item class="text-h6">
        {{ $t("preferences._title") }}
      </v-list-item>
    </template>
    <v-list>
      <v-list-item
        v-for="{ key, depth } in linarizedPreferences"
        :id="`toc-${key}`"
        :key="key"
        :class="`ps-${depth * 3}`"
        link
        :to="`#${key}`"
        :title="$t(`preferences.${key}._title`)"
        color="primary"
        style="color: inherit"
      />
    </v-list>
  </v-navigation-drawer>
</template>
<script setup lang="ts">
import { useDisplay } from "vuetify";
import DefaultPreference from "./DefaultPreference.vue";
import type { Component } from "vue";
import { computed, defineAsyncComponent } from "vue";
import { usePreferences } from "@/stores/preferences";

const $preferences = usePreferences();
const { mobile } = useDisplay();
const formatPreference = (key: string) =>
  key
    .split(".")
    .map(
      (s) => s.charAt(0).toUpperCase() + (s.length > 1 ? s.substring(1) : ""),
    )
    .join("-");

// Import all defined custom preferences asyncly
const modules: Record<string, () => Promise<Component>> =
  import.meta.glob<Component>("./Preference-*.vue");
const components = Object.fromEntries(
  Object.entries(modules).map(([key, value]) => {
    const _key = key.match(/\.\/Preference-(.*)\.vue/);
    return [(_key ?? [])[1], defineAsyncComponent(value)];
  }),
);

const linarizedPreferences = computed(() =>
  $preferences.flattenedCategoriesOrdering.flatMap(([key, keys]) => [
    { key, depth: 1 },
    ...keys.map((_key) => ({
      key: `${key}.${_key}`,
      // @ts-ignore key and _key may overlap iff there are preferences and groups in the same hierarchy layer.
      depth: key === _key ? 1 : 2,
    })),
  ]),
);
</script>
