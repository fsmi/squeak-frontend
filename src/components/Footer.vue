<template>
  <v-footer color="background" class="align-end">
    <v-row justify="center" no-gutters>
      <v-btn
        href="https://www.fsmi.org/datenschutz/"
        variant="plain"
        class="mx-2"
        rounded="xl"
        target="_blank"
      >
        {{ $t("footer.privacyLink") }}
      </v-btn>
      <v-btn
        href="https://www.fsmi.org/impressum/"
        variant="plain"
        class="mx-2"
        rounded="xl"
        target="_blank"
      >
        {{ $t("footer.imprintLink") }}
      </v-btn>
      <v-btn
        to="/licenses"
        variant="plain"
        class="mx-2"
        rounded="xl"
        target="_blank"
      >
        {{ $t("footer.licensesLink") }}
      </v-btn>
      <v-col class="text-center mt-4" cols="12">
        &copy; {{ currentYear }} {{ $t("footer.copyrightText") }}
      </v-col>
      <v-col class="text-center" cols="12">
        {{ $t("footer.appVersion", { version }) }}
      </v-col>
    </v-row>
  </v-footer>
</template>

<script setup lang="ts">
import { computed } from "vue";

const currentYear = computed(() => new Date().getFullYear());
const version = __APP_VERSION__;
</script>
