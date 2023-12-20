<template>
  <v-footer color="background" class="align-end">
    <v-row justify="center" no-gutters>
      <v-btn
        href="https://www.fsmi.uni-karlsruhe.de/Datenschutz.html"
        color="black"
        variant="plain"
        class="mx-2"
        rounded="xl"
        target="_blank"
      >
        {{ $t("footer.privacyLink") }}
      </v-btn>
      <v-btn
        href="https://www.fsmi.uni-karlsruhe.de/Impressum.html"
        color="black"
        variant="plain"
        class="mx-2"
        rounded="xl"
        target="_blank"
      >
        {{ $t("footer.imprintLink") }}
      </v-btn>
      <v-col class="text-center mt-4" color="accent" cols="12">
        &copy; {{ currentYear }} {{ $t("footer.copyrightText") }}
      </v-col>
    </v-row>
  </v-footer>
</template>

<script setup lang="ts">
import { computed } from "vue";

const currentYear = computed(() => new Date().getFullYear());
</script>
