<template>
  <v-switch
    v-if="(typeof value === 'boolean')"
    :label="address"
    v-model="value"
    @update:model-value="($event) => {
      if ($event !== null) {
        $usePreferences.setPreference(address, $event)
        value = $event
      }
    }"
  />
</template>
<script setup lang="ts">

const { $usePreferences } = useNuxtApp();

const props = defineProps<{
  address: string;
}>();
const value = ref($usePreferences.getPreference(props.address));
console.log("reload", props.address)
</script>