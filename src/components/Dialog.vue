<template>
  <v-dialog
    v-model="dialogProps.open"
    :persistent="(dialogProps as DialogProps).forceUsage ?? false"
    width="auto"
    @update:model-value="
      if (
        !$event &&
        !!dialogProps.abortCallback &&
        (dialogProps.handleDismissAsAbort === undefined ||
          dialogProps.handleDismissAsAbort === true)
      ) {
        dialogProps.abortCallback();
      }
    "
  >
    <v-card
      v-if="dialogProps.open"
      :max-width="dialogProps.width?.max"
      :min-width="dialogProps.width?.min"
    >
      <v-card-title v-if="dialogProps.title">
        {{ dialogProps.title }}
      </v-card-title>
      <v-card-subtitle v-if="dialogProps.subtitle">
        {{ dialogProps.subtitle }}
      </v-card-subtitle>
      <v-card-text>
        <template v-if="dialogProps.message">
          {{ dialogProps.message }}
        </template>
        <component
          :is="dialogProps.content.component"
          v-else-if="dialogProps.content"
          :dialog-confirm-label="
            (label: string) =>
              ((dialogProps as DialogProps).confirmLabel = label)
          "
          v-bind="dialogProps.content.props ?? {}"
        />
      </v-card-text>
      <v-card-actions>
        <v-btn
          v-if="secondaryLabel"
          variant="elevated"
          color="inverse-primary"
          :disabled="!secondaryEnabled()"
          @click="
            dialogProps.secondaryAction!();
            if (dialogProps.closeManually) {
              dialogProps = { open: false };
            }
          "
        >
          {{ secondaryLabel }}
        </v-btn>
        <v-btn
          variant="elevated"
          color="primary"
          :disabled="!confirmEnabled()"
          @click="
            dialogProps.callbackFn();
            if (dialogProps.closeManually) {
              dialogProps = { open: false };
            }
          "
        >
          {{ dialogProps.confirmLabel }}
        </v-btn>
        <v-btn
          v-if="dialogProps.abortLabel"
          color="secondary"
          @click="
            () => {
              if (!!dialogProps.abortCallback) {
                dialogProps.abortCallback();
              }
              dialogProps = { open: false };
            }
          "
        >
          {{ dialogProps.abortLabel }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { useDialog, type DialogProps } from "@/stores/dialog";
import { computed, ref } from "vue";
const dialogProps = ref(useDialog().dialog);
const confirmEnabled = computed(() => {
  return () => {
    if ((dialogProps.value as DialogProps).confirmEnabled) {
      return (dialogProps.value as DialogProps).confirmEnabled!();
    } else {
      return true;
    }
  };
});
const secondaryEnabled = computed(() => {
  return () => {
    if ((dialogProps.value as DialogProps).secondaryEnabled) {
      return (dialogProps.value as DialogProps).secondaryEnabled!();
    } else {
      return true;
    }
  };
});
const secondaryLabel = computed(() => {
  if ((dialogProps.value as DialogProps).secondaryLabel) {
    return (dialogProps.value as DialogProps).secondaryLabel!();
  }
  return undefined;
});
useDialog().$subscribe(() => (dialogProps.value = useDialog().dialog));
</script>
