<template>
    <v-dialog
      v-model="data.open"
      width="auto"
      @update:model-value="
        (event) => {
          if (!event && !!data.abortCallback) {
            data.abortCallback();
          }
        }
      "
    >
      <v-card v-if="data.open">
        <v-card-title v-if="data.title">
          {{ data.title }}
        </v-card-title>
        <v-card-subtitle v-if="data.subtitle">
          {{ data.subtitle }}
        </v-card-subtitle>
        <v-card-text>{{ data.message }}</v-card-text>
        <v-card-actions>
          <v-btn
            variant="elevated"
            color="primary"
            @click="
              data.callbackFn();
              data = { open: false };
            "
          >
            {{ data.confirmLabel }}
          </v-btn>
          <v-btn
            v-if="data.abortLabel"
            color="primary"
            @click="
              () => {
                if (!!data.abortCallback) {
                  data.abortCallback();
                }
                data = { open: false };
              }
            "
          >
            {{ data.abortLabel }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
</template>

<script setup lang="ts">
import { useDialog } from "@/stores";
import { ref } from "vue";
const data = ref(useDialog().dialog);
useDialog().$subscribe(() => data.value = useDialog().dialog);
</script>
