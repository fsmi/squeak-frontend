<template>
    <v-list v-for="[top, item] in Object.entries($usePreferences.getFlattened())">
      {{ top }}
      <v-list-item v-if="(typeof item === 'object')" v-for="[group,] in Object.entries(item)">
        <template #title>
          {{ group }}
        </template>
          <component 
            :is="components[`${formatPreference(top)}-${formatPreference(group)}`] ?? DefaultPreference" 
            :address="`${top}.${group}`"
          />
      </v-list-item>
    </v-list>
</template>
<script setup lang="ts">
import DefaultPreference from "./DefaultPreference.vue"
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

const preferences = ref($usePreferences.getFlattened());
$usePreferences.attach(() => preferences.value = $usePreferences.getFlattened())
</script>