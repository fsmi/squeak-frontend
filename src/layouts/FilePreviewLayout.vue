<template>
  <v-container id="container" class="ma-0 pa-0" fluid>
    <v-row justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0" :class="{ 'pt-0': mobile }" sm="12" md="8">
        <v-card
          :elevation="mobile ? '0' : '5'"
          class="pa-5 mx-0 mx-md-2 rounded-lg"
        >
          <slot />
        </v-card>
      </v-col>

      <!-- TODO: Make this Element sticky! Or at least its content -->
      <v-col v-if="!mobile" class="d-none d-md-inline" sm="12" md="4">
        <v-card class="w-100 h-100">
          <v-card-title class="text-center"> Preview </v-card-title>
          <v-card-text class="w-100 d-flex">
            <Suspense>
              <FilePreview v-if="file" :file="file" />
            </Suspense>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";
import { useFilePreview } from "@/stores/filePreview";
import { storeToRefs } from "pinia";
import FilePreview from "@/components/FilePreview.vue";

const file = storeToRefs(useFilePreview()).file;
const { mobile } = useDisplay();
</script>

<style scoped>
.pdf {
  margin: auto;
  width: clamp(400px, 50%, 800px);
  aspect-ratio: 1 / 1.4143;
}
</style>
