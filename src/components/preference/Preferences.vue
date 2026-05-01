<template>
  <Transition>
    <v-container>
      <v-row>
        <v-col md="8" class="mx-auto">
          <template v-for="([top, item], index) in ordering" :key="top">
            <v-card class="py-4 px-4" elevation="0">
              <v-card-title>
                <span :id="top" class="anchor text-h5 font-weight-bold">{{
                  $t(categoryTitle(top))
                }}</span>
              </v-card-title>
              <v-card-text>
                <template v-if="typeof item === 'object'">
                  <component
                    :is="
                      components[prefComponentFormat(top, group)] ??
                      DefaultPreference
                    "
                    v-for="group in item"
                    :key="preferenceAddress(top, group)"
                    :address="preferenceAddress(top, group)"
                  />
                </template>
                <component
                  :is="
                    components[`${prefComponentFormat(top, '')}}`] ??
                    DefaultPreference
                  "
                  v-else
                  :address="preferenceAddress(top, '')"
                />
              </v-card-text>
            </v-card>
            <v-divider v-if="index !== ordering.length - 1" />
          </template>
        </v-col>
      </v-row>
    </v-container>
  </Transition>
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
        :title="$t(categoryTitle(key))"
        color="primary"
        @click="() => scroll()"
      />
    </v-list>
  </v-navigation-drawer>
</template>
<script setup lang="ts">
import { useDisplay } from "vuetify";
import DefaultPreference from "./DefaultPreference.vue";
import type { Component } from "vue";
import { computed, defineAsyncComponent, onMounted } from "vue";
import {
  usePreferences,
  type FlattenedPreferenceGroup,
  type PreferenceKeys,
  type PreferencesGroupPrefixKeys,
} from "@/stores/preferences";
import { useRoute } from "vue-router";

const props = defineProps<{
  prefix?: PreferencesGroupPrefixKeys;
}>();

const $preferences = usePreferences();
const { mobile } = useDisplay();
const formatPreference = (key: string) =>
  key
    .split(".")
    .map(
      (s) => s.charAt(0).toUpperCase() + (s.length > 1 ? s.substring(1) : ""),
    )
    .join("-");

const prefComponentFormat = (top: string, key: string) => {
  if (props.prefix) {
    return `${formatPreference(props.prefix)}-${formatPreference(top)}${key === "" || key === top ? "" : `-${formatPreference(key)}`}`;
  } else {
    return `${formatPreference(top)}${key === "" || key === top ? "" : `-${formatPreference(key)}`}`;
  }
};

const preferenceAddress = (top: string, key: string) => {
  if (props.prefix) {
    return `${props.prefix}.${top}${top === key ? `` : `.${key}`}`;
  } else {
    return `${top}${top === key ? `` : `.${key}`}`;
  }
};

const categoryTitle = (top: string) => {
  if (props.prefix) {
    return `preferences.${props.prefix}.${top}._title`;
  } else {
    return `preferences.${top}._title`;
  }
};

const _categories = computed(() => {
  if (props.prefix) {
    return $preferences.getPrefixFlattenedCategories(props.prefix);
  } else {
    return $preferences.flattenedCategories;
  }
});

const ordering = computed(() => {
  const order = props.prefix
    ? $preferences.getPrefixFlattenedCategoriesOrdering(props.prefix)
    : $preferences.flattenedCategoriesOrdering;

  const filteredOrder = order.map(([key, items]) => [
    key,
    items.filter((item) => {
      // if the item and the key are the same, then the key actually corresponds to a direct child of the top-level group of the prefix
      if (item === key) {
        return (
          $preferences[
            `${`${props.prefix}.${key}` as PreferenceKeys}.granted`
          ] === true
        );
      } else {
        return (
          $preferences[`${`${key}.${item}` as PreferenceKeys}.granted`] === true
        );
      }
    }),
  ]);
  console.log(
    "received",
    order,
    "filtered",
    filteredOrder,
    $preferences["eastereggs.cheeseAsCursor.granted"],
  );

  return filteredOrder as typeof order;
});

// Import all defined custom preferences asyncly
const modules: Record<string, () => Promise<Component>> =
  import.meta.glob<Component>("./Preference-*.vue");
const components = Object.fromEntries(
  Object.entries(modules).map(([key, value]) => {
    const _key = key.match(/\.\/Preference-(.*)\.vue/);
    return [(_key ?? [])[1], defineAsyncComponent(value)];
  }),
);

const linarizedPreferences = computed(() => {
  return ordering.value.flatMap(([key, keys]: [string, string[]]) => [
    { key, depth: 1 },
    ...keys
      .filter((_key) => key !== _key)
      .map((_key) => ({
        key: `${key}.${_key}`,
        // @ts-ignore key and _key may overlap iff there are preferences and groups in the same hierarchy layer.
        depth: key === _key ? 1 : 2,
      })),
  ]);
});

function scroll() {
  document.getElementById(window.location.hash.substring(1))?.scrollIntoView();
}

onMounted(() => {
  if (useRoute().hash) {
    scroll();
  }
});
</script>

<style lang="scss">
:global(html) {
  scroll-behavior: smooth;
}
</style>
