<template>
  <EmptyLayout>
    <v-row justify="center" class="pa-4 mx-md-15">
      <v-card
        class="v-col-12 pb-9"
        :title="$t('licenses.heading')"
        :text="$t('licenses.acknowledgement')"
      >
        <v-data-table-virtual
          :headers="headers"
          :items="depsLicences"
          :mobile="mobile"
        />
      </v-card>
    </v-row>
  </EmptyLayout>
</template>

<script setup lang="ts">
import LicenseOutput from "@/../licenses/frontend.json";
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify/lib/composables/display";

type LicenseData = {
  [key in
    | "name"
    | "version"
    | "license"
    | "url"
    | "vendorurl"
    | "vendorname"]: string;
};
const depsLicences: LicenseData[] = LicenseOutput.data.body.map(
  (data) =>
    Object.fromEntries(
      LicenseOutput.data.head.map((key, i) => [key.toLowerCase(), data[i]]),
    ) as LicenseData,
);

const { t: $t } = useI18n();
const { mobile } = useDisplay();

const headers = [
  { key: "name", title: $t("licenses.name") },
  { key: "version", title: $t("licenses.version") },
  { key: "license", title: $t("licenses.license") },
  { key: "url", title: $t("licenses.url") },
  { key: "vendorname", title: $t("licenses.vendorname") },
  { key: "vendorurl", title: $t("licenses.vendorurl") },
];
</script>
