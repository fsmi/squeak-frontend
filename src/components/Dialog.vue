<template>
    <v-dialog
      v-model="dialog.open"
      width="auto"
      @update:model-value="
        (event) => {
          if (!event && !!dialog.abortCallback) {
            dialog.abortCallback();
          }
        }
      "
    >
      <v-card v-if="dialog.open">
        <v-card-title v-if="dialog.title">
          {{ dialog.title }}
        </v-card-title>
        <v-card-subtitle v-if="dialog.subtitle">
          {{ dialog.subtitle }}
        </v-card-subtitle>
        <v-card-text>{{ dialog.message }}</v-card-text>
        <v-card-actions>
          <v-btn
            variant="elevated"
            color="primary"
            @click="
              dialog.callbackFn();
              dialog = { open: false };
            "
          >
            {{ dialog.confirmLabel }}
          </v-btn>
          <v-btn
            v-if="dialog.abortLabel"
            color="primary"
            @click="
              () => {
                if (!!dialog.abortCallback) {
                  dialog.abortCallback();
                }
                dialog = { open: false };
              }
            "
          >
            {{ dialog.abortLabel }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
</template>

<script setup lang="ts">
import { useDialog } from "@/stores";
const { dialog } = useDialog();
</script>
