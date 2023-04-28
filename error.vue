<template>
  <v-app>
    <Navbar />
    <v-main>
      <v-container>
        <v-row justify="center">
          <v-col cols="4">
            <!-- When rendered on the client the statusCode is a number. :) -->
            <h1 v-if="String(error.statusCode) === '404'">
              {{ $t("error.notFound") }}
            </h1>
            <h1 v-else>{{ $t("error.serverError") }}</h1>
            <i18n-t keypath="error.hint" tag="p">
              <template v-slot:link>
                <NuxtLink to="/">{{ $t("error.homePage") }}</NuxtLink>
              </template>
            </i18n-t>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { NuxtError } from "nuxt/dist/app/composables";

const props = defineProps<{
  error: NuxtError;
}>();
</script>
