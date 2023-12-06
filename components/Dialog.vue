<template>
  <ClientOnly>
    <v-dialog
      v-model="dialogProps.open"
      width="auto"
      @focusout="lostFocus = true"
      @focusin="lostFocus = false"
      @update:model-value="
        (event) => {
          if (!event && !!dialogProps.abortCallback) {
            dialogProps.abortCallback();
          }
        }
      "
    >
      <v-card v-if="dialogProps.open">
        <v-card-title v-if="dialogProps.title">
          {{ dialogProps.title }}
        </v-card-title>
        <v-card-subtitle v-if="dialogProps.subtitle">
          {{ dialogProps.subtitle }}
        </v-card-subtitle>
        <v-card-text>{{ dialogProps.message }}</v-card-text>
        <v-card-actions>
          <v-btn
            variant="elevated"
            color="primary"
            @click="
              dialogProps.callbackFn();
              dialogProps = { open: false };
            "
          >
            {{ dialogProps.confirmLabel }}
          </v-btn>
          <v-btn
            v-if="dialogProps.abortLabel"
            color="primary"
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
  </ClientOnly>
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";

const lostFocus = ref(false);
const { $dialog } = useNuxtApp();
const dialogProps = $dialog.useDialog();
</script>
