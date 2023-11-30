<template>
    <v-table v-if="!mobile">
    <thead>
      <tr>
        <slot name="header" />
      </tr>
    </thead>
    <tbody>
      <slot name="items" :items="items"/>
    </tbody>
  </v-table>
  <v-list density="compact" v-else>
    <ClientOnly>
      <slot name="mobile" :items="items" />
    </ClientOnly>
  </v-list>
</template>

<script lang="ts" setup generic="T extends object">
import { useDisplay } from 'vuetify';

const { mobile } = useDisplay();

defineProps<{
  items: T[]
}>();
</script>
