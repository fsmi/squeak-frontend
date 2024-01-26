<template>
  <slot
    name="title"
    :label="$t(`metadata.${props.label}.label`)"
    :question="$t(`metadata.${props.label}.question`)"
  />
  <v-container class="ma-0 pa-0" fluid>
    <v-row v-for="(item, index) in model.value" :key="index">
      <v-col>
        <slot
          :props="props"
          :item="item"
          :emit="
            ($event: typeof item) => {
              model.value[index] = $event as InnerMetadata<true>;
              emitUpdate();
            }
          "
          :index="index"
        >
          <metadata-any
            v-model="model.value[index]"
            :labels="labels"
            :metadata="item"
            v-bind="$attrs"
            @update:metadata="
              {
                model.value[index] = $event as InnerMetadata<true>;
                emitUpdate();
              }
            "
          />
        </slot>
      </v-col>
      <v-col v-if="!!multiple" :sm="1">
        <v-btn
          :disabled="model.value.length <= 1"
          :icon="mdiDelete"
          variant="text"
          @click="
            model.value = model.value.filter((_, i) => i !== index);
            emitUpdate();
          "
        />
      </v-col>
    </v-row>
    <v-row v-if="!!multiple">
      <v-btn
        variant="flat"
        block
        @click="
          () => {
            let cloned = clone(model.value[0]);
            if (cloned.type === 'List' || cloned.type === 'Tuple') {
              cloned.value = cloned.value.map(removeValue);
            }
            model.value.push(cloned);
            emitUpdate();
          }
        "
      >
        <v-icon :icon="mdiPlus" />
      </v-btn>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { mdiDelete, mdiPlus } from "@mdi/js";
import clone from "nanoclone";
import {
  removeValue,
  type InnerMetadata,
  type MetadataList,
} from "@/utils/MetadataOperation";
import MetadataAny from "./MetadataAny.vue";

const model = defineModel<MetadataList<true, true>>({ required: true });
const props = defineProps<{
  label?: string;
  labels?: string[];
  multiple?: boolean;
  title?: string;
}>();

const emitUpdate = () => {
  emit("update:metadata", model.value);
};

const emit = defineEmits<{
  (event: "update:metadata", data: MetadataList<true, true>): void;
}>();
</script>
