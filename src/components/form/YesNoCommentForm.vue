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
              inline
              v-bind="{ ...$attrs }"
              @update:model-value="emitUpdate()"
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
              <v-radio :value="$t('_.yes')" :label="$t('_.yes')" />
              <v-radio :value="$t('_.no')" :label="$t('_.no')" />
              <v-radio :value="$t('_.maybe')" :label="$t('_.maybe')" />
            </v-radio-group>
          </div>
        </template>
      </v-hover>
    </div>
    <CommentForm
      v-if="selection"
      label="Explanation"
      :tooltip="tooltip"
      v-bind="$attrs"
      :rules="applyCommentRules ? $attrs['rules'] : undefined"
      @update:model-value="
        comment = $event;
        emitUpdate();
      "
    />
  </div>
</template>
<script setup lang="ts">
import { mdiCloseCircle } from "@mdi/js";
import CommentForm from "./CommentForm.vue";
import { ref } from "vue";

const props = defineProps<{
  label: string | undefined;
  comment?: string | null;
  tooltip?: string;
  applyCommentRules?: boolean;
  clearable?: boolean;
}>();
const selection = ref(null);
const comment = ref(props.comment);

const emit = defineEmits<{
  (e: "update:model-value", v: string): void;
  (e: "click:clear"): void;
}>();

const emitUpdate = () => {
  if (selection.value) {
    emit("update:model-value", `${selection.value}. \n ${comment.value ?? ""}`);
  }
};
</script>
