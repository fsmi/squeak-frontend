<template>
  <v-container>
    <v-row>
      <v-col md="8" class="mx-auto">
        <v-card
          v-for="[top, item] in Object.entries(
            $preferences.flattenedCategories,
          )"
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
              v-for="[group] in Object.entries(item)"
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
        v-for="item in linearizePreferences($preferences.flattened)"
        :id="`toc-${item.prefKey}`"
        :key="item.prefKey"
        :class="`ps-${item.depth * 3}`"
        link
        :to="`#${item.prefKey}`"
        :title="$t(`preferences.${item.prefKey}._title`)"
        color="primary"
        style="color: inherit"
      />
    </v-list>
  </v-navigation-drawer>
</template>
<script setup lang="ts">
import { useDisplay } from "vuetify";
import type { FlattenedPreferences } from "@/stores/preferences";
import DefaultPreference from "./DefaultPreference.vue";
import type { Component } from "vue";
import { defineAsyncComponent } from "vue";
import { usePreferences } from "@/stores/preferences";

const $preferences = usePreferences();
console.log("categories", $preferences.flattened);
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

const linearizePreferences: (
  preferences: FlattenedPreferences,
) => { depth: number; prefKey: string }[] = (preferences) => {
  return Object.entries(preferences).flatMap(([key, value]) => {
    if (typeof value !== "object") {
      return [{ depth: 1, prefKey: key }];
    }
    return [
      { depth: 1, prefKey: key },
      ...Object.keys(value).map((subkey) => ({
        depth: 2,
        prefKey: key + "." + subkey,
      })),
    ];
  });
};
</script>
