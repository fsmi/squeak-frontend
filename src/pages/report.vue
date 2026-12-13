<template>
  <v-app>
    <Navbar />
    <v-main>
      <v-container>
        <v-row justify="center">
          <v-col md="4" cols="10">
            <h1>
              {{ $t("errorReport.title") }}
            </h1>
          </v-col>
        </v-row>
        <v-row justify="center">
          <v-col md="4" cols="10">
            {{ $t("errorReport.description") }}
          </v-col>
        </v-row>
        <v-row justify="center">
          <v-col class="d-flex align-end" md="4" cols="10">
            <v-btn
              :text="$t('errorReport.reportButton')"
              color="primary"
              @click="
                () =>
                  downloadReport(index ? logger.logs.value[index] : undefined)
              "
            />
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { logger } from "@/stores/logging";
import { downloadReport } from "@/utils/DownloadLogs";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
const $t = useI18n().t;
const $route = useRoute();
const index = computed(() => {
  const index = $route.query?.index;
  if (Array.isArray(index)) {
    return Number(index[0]) as number | undefined;
  } else {
    return Number(index) as number;
  }
});
</script>
