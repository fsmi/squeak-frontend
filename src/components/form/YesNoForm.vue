<template>
  <div>
    <div>
      <v-tooltip
        v-if="!!tooltip"
        activator="parent"
        :text="tooltip"
        location="end"
      />

      <v-hover>
        <template #default="{ isHovering, props: hover }">
          <div v-bind="hover">
            <v-radio-group
              :model-value="selection"
              :label="label"
              :density="density"
              :error="error"
              inline
              v-bind="$attrs"
              @update:model-value="
                if ($event != undefined) {
                  error = false;
                  emit('update:model-value', $event);
                }
              "
            >
              <template #append="{ reset }">
                <v-fade-transition>
                  <v-icon
                    v-if="clearable && isHovering"
                    transition="fade-transition"
                    :icon="mdiCloseCircle"
                    @click="
                      reset();
                      emit('click:clear');
                      if (manualError) {
                        error = true;
                      }
                    "
                  />
                </v-fade-transition>
              </template>
              <v-radio :value="true" :label="$t('_.yes')" />
              <v-radio :value="false" :label="$t('_.no')" />
            </v-radio-group>
          </div>
        </template>
      </v-hover>
    </div>
  </div>
</template>
<script setup lang="ts">
import { mdiCloseCircle } from "@mdi/js";
import { ref, watchEffect } from "vue";

const props = defineProps<{
  label: string | undefined;
  tooltip?: string;
  density?: "default" | "compact" | "comfortable";
  clearable?: boolean;
  manualError?: boolean;
}>();
const selection = defineModel<boolean>();
const error = ref(false);

watchEffect(() => {
  if (props.manualError) {
    error.value = selection.value === null || selection.value === undefined;
  }
});

const emit = defineEmits<{
  (e: "update:model-value", v: boolean): void;
  (e: "click:clear"): void;
}>();
</script>
