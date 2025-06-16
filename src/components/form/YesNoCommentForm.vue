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
        inline
        v-bind="$attrs"
        @update:model-value="emitUpdate()"
      >
        <v-radio :value="$t('_.yes')" :label="$t('_.yes')" />
        <v-radio :value="$t('_.no')" :label="$t('_.no')" />
        <v-radio :value="$t('_.maybe')" :label="$t('_.maybe')" />
      </v-radio-group>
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
import CommentForm from "./CommentForm.vue";
import { ref } from "vue";

const props = defineProps<{
  label: string | undefined;
  comment?: string | null;
  tooltip?: string;
  applyCommentRules?: boolean;
}>();
const selection = ref(null);
const comment = ref(props.comment);

const emit = defineEmits<{
  (e: "update:model-value", v: string): void;
}>();

const emitUpdate = () => {
  if (selection.value) {
    emit("update:model-value", `${selection.value}. \n ${comment.value ?? ""}`);
  }
};
</script>
