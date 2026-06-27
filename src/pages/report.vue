<template>
  <v-app>
    <Navbar />
    <v-main>
      <v-container>
        <v-row justify="center">
          <v-col cols="4">
            <h1>
              {{ $t("errorReport.title") }}
            </h1>
          </v-col>
        </v-row>
        <v-row justify="center">
          <v-col cols="4">
            {{ $t("errorReport.description") }}
          </v-col>
        </v-row>
        <v-row justify="center">
          <v-col class="d-flex align-end" cols="4">
            <v-btn
              :text="$t('errorReport.reportButton')"
              color="primary"
              @click="() => downloadReport()"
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
import { DateTime } from "luxon";
import { useI18n } from "vue-i18n";
const $t = useI18n().t;
</script>
