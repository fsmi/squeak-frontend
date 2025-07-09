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
import { DateTime } from "luxon";
import { useI18n } from "vue-i18n";
const $t = useI18n().t;

const downloadReport = () => {
  const blob = new Blob([JSON.stringify(logger.logs.value, null, 2)], {
    type: "text/json",
  });

  const a = window.document.createElement("a");
  a.style.setProperty("display", "none");
  window.document.body.appendChild(a);
  a.href = URL.createObjectURL(blob);
  a.download = `squeak-log-${DateTime.now().toISO()}.json`;
  a.click();
  window.URL.revokeObjectURL(URL.createObjectURL(blob));
  a.remove();

  window.location.href = `mailto:squeak@fsmi.org?cc=webmaster@fsmi.org&subject=${encodeURIComponent(
    $t("errorReport.mail.title"),
  )}&body=${encodeURIComponent($t("errorReport.mail.body"))}`;
};
</script>
