<template>
  <div>
    <div>
      <v-tooltip
        v-if="!!tooltip"
        activator="parent"
        :text="tooltip"
        location="end"
      />
      <v-radio-group
        v-model="selection"
        variant="outlined"
        :label="label"
        :density="density"
        inline
        v-bind="$attrs"
        @update:model-value="
          if (selection != undefined) {
            emit('update:model-value', selection);
          }
        "
      >
        <v-radio :value="true" :label="$t('_.yes')" />
        <v-radio :value="false" :label="$t('_.no')" />
      </v-radio-group>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from "vue";

defineProps<{
  label: string | undefined;
  tooltip?: string;
  density?: "default" | "compact" | "comfortable";
}>();
const selection = ref(null);

const emit = defineEmits<{
  (e: "update:model-value", v: boolean): void;
}>();
</script>
