<template>
  <component :is="comp" v-if="comp" :provider="$route.params.provider" />
</template>
<script setup lang="ts">
import { computed, defineAsyncComponent, type Component } from "vue";
import { useRoute } from "vue-router/auto";

// Import all defined custom preferences asyncly
const modules: Record<string, () => Promise<Component>> =
  import.meta.glob<Component>("@/components/auth/*-*-Auth.vue");
const components: {
  [key: string]: { [flow: string]: ReturnType<typeof defineAsyncComponent> };
} = {};
Object.entries(modules).forEach(([key, value]) => {
  const groups = key.match(/auth\/(.*)-(.*)-Auth.vue/);
  const _key = (groups ?? [])[1].toLowerCase();
  const _flow = (groups ?? [])[2].toLowerCase();
  if (components[_key] === undefined) {
    components[_key] = {};
  }
  components[_key][_flow] = defineAsyncComponent(value);
});

const $route = useRoute() as { params: { provider: string; flow: string } };
const comp = computed(
  () =>
    (components[$route.params.provider] ?? {})[$route.params.flow] ?? undefined,
);
</script>
