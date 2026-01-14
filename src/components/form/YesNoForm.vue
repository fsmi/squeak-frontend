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
              v-model="selection"
              variant="outlined"
              :label="label"
              :density="density"
              inline
              v-bind="$attrs"
              @click:clear="emit('click:clear')"
              @update:model-value="
                if (selection != undefined) {
                  emit('update:model-value', selection);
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
import { ref } from "vue";

defineProps<{
  label: string | undefined;
  tooltip?: string;
  density?: "default" | "compact" | "comfortable";
  clearable?: boolean;
}>();
const selection = ref(null);

const emit = defineEmits<{
  (e: "update:model-value", v: boolean): void;
  (e: "click:clear"): void;
}>();
</script>
