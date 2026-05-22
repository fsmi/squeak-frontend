<template>
  <div class="h-0 w-100 d-flex flex-column align-center">
    <div
      class="d-flex flex-column align-center"
      style="position: fixed; z-index: 3; top: 70px"
    >
      <v-alert
        v-for="toast in $toasts.toasts"
        :key="toast.deleteAt"
        :type="toast.color"
        style="margin-top: 10px"
        :icon="toast.icon"
        closable
        @mouseover="toast.reset(toast)"
        @mousemove="toast.reset(toast)"
      >
        <v-container>
          <v-row>
            <v-col>
              {{ toast.message }}
            </v-col>
          </v-row>
          <v-row v-if="toast.report === true">
            <v-col class="d-flex align-end flex-column">
              <v-btn text="Report" color="primary" to="/report" />
            </v-col>
          </v-row>
        </v-container>
      </v-alert>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToasts } from "@/stores/toasts";

const $toasts = useToasts();
</script>
