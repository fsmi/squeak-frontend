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

      <v-col v-if="!mobile" class="d-none d-md-inline mt-0" sm="12" md="4">
        <div class="w-100" style="position: sticky; top: 7vh">
          <v-card class="w-100" elevation="5">
            <v-card-title class="text-center text-h5 font-weight-bold">
              {{ $t("preview") }}
            </v-card-title>
            <v-card-text class="w-100 d-flex" style="min-height: 80vh">
              <Suspense>
                <FilePreview v-if="file" :file="file" />
              </Suspense>
            </v-card-text>
          </v-card>
        </div>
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
  width: auto;
  height: clamp(400px, calc(30vw * 1.4143), 85vh);
  aspect-ratio: 1 / 1.4143;
}
</style>
