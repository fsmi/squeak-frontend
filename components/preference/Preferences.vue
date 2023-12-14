<template>
  <v-container class="w-75 mx-a">
    <v-card v-for="[top, item] in Object.entries($usePreferences.getFlattened())">
      <v-card-title>
        <span :id="top" class="anchor">{{ top }}</span>
      </v-card-title>
      <v-list>
        <v-list-item v-if="(typeof item === 'object')" v-for="[group,] in Object.entries(item)">
          <template #title>
            <span :id="`${top}.${group}`" class="anchor">{{ group }}</span>
          </template>
          <component 
            :is="components[`${formatPreference(top)}-${formatPreference(group)}`] ?? DefaultPreference" 
            :address="`${top}.${group}`"
          />
        </v-list-item>
      </v-list>
    </v-card>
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
        Content
      </v-list-item>
    </template>
    <v-list>
      <v-list-item link v-for="item in linearizePreferences($usePreferences.getFlattened())">
        <template #title>
          <span :class="`ps-${item.depth * 3}`">
            <a :href="`#${item.prefKey}`" class="text-decoration-none" style="color: inherit">{{ item.prefKey }}</a>
          </span>
        </template>
      </v-list-item>
    </v-list>
  </v-navigation-drawer>
</template>
<script setup lang="ts">
import { FlattenedPreferences } from "~/plugins/preferences.client";
import DefaultPreference from "./DefaultPreference.vue"
import { useDisplay } from "vuetify/lib/framework.mjs";

const { mobile } = useDisplay();
const { $usePreferences } = useNuxtApp();
const formatPreference = (key: string) =>
  key.split('.')
    .map((s) => s.charAt(0).toUpperCase() + (s.length > 1 ? s.substring(1) : ''))
    .join('-')

// Import all defined custom preferences asyncly
const modules: Record<string,() => Promise<Component>> = import.meta.glob<Component>("./Preference-*.vue")
const components = Object.fromEntries(
  Object.entries(modules).map(([key, value]) => {
    const _key = key.match(/\.\/Preference-(.*)\.vue/);
    return [_key!![1], defineAsyncComponent(value)]
  }
));

const linearizePreferences: (preferences: FlattenedPreferences) => {depth: number, prefKey: string}[] = (preferences) => {
  return Object.entries(preferences).flatMap(([key, value]) => {
    if (typeof value !== 'object') {
      return [
        { depth: 1, prefKey: key }
      ]
    }
    return [
      { depth: 1, prefKey: key },
      ...Object.keys(value).map((subkey) => ({
        depth: 2,
        prefKey: key + '.' + subkey
      }))
    ]
  })
}

const preferences = ref($usePreferences.getFlattened());
$usePreferences.attach(() => preferences.value = $usePreferences.getFlattened())
</script>

<style scoped>
.anchor {
  padding-top: 80px;
  margin-top: -80px;
}
</style>