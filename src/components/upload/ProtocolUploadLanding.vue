<template>
  <v-container class="text-body-1" style="white-space: preserve-breaks">
    <v-row>
      <v-col class="d-flex justify-center">
        <v-img
          class="ml-2 pointer"
          :src="
            useTheme().current.value.dark
              ? '/img/logo-no-text.svg'
              : '/img/logo-no-text-black.svg'
          "
          max-width="20%"
          min-width="200px"
          color="text-surface"
          contain
        />
      </v-col>
    </v-row>
    <v-row>
      <v-col class="d-flex justify-center">
        <h2 class="text-h2 mx-2 mb-2">
          {{ $t("uploadPage.landing.hi") }}
        </h2>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        {{ $t("uploadPage.landing.greeting") }}
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <h3 class="text-h4">
          {{ $t("uploadPage.landing.howToGenerateProtocolTitle") }}
        </h3>
      </v-col>
    </v-row>
    <v-row>
      <v-col>{{ $t("uploadPage.landing.generateIntroduction") }}</v-col>
    </v-row>
    <v-row>
      <v-col>
        <ol type="1" class="mx-4">
          <li class="mb-4">
            <h4 class="text-bold">
              {{ $t("uploadPage.landing.generateTitlePageTitle") }}
            </h4>
            <p>
              {{ $t("uploadPage.landing.generateTitlePageDesc") }}
            </p>
          </li>
          <li>
            <h4 class="text-bold">
              {{ $t("uploadPage.landing.writeProtocolTitle") }}
            </h4>
            <p>
              {{ $t("uploadPage.landing.useTemplates") }}
            </p>
            <v-btn
              class="ma-2"
              :text="$t('uploadPage.landing.templateButtonLabel')"
              color="primary"
              variant="flat"
              :href="protocolTemplatesHref"
            />
            <p>
              {{ $t("uploadPage.landing.writeProtocol") }}
            </p>
          </li>
        </ol>
      </v-col>
    </v-row>
  </v-container>

  <p class="text-body-1" />
  <ol />
  <p class="text" />
</template>
<script setup lang="ts">
import { protocolTemplatesHref } from "@/config/constants";
import { useTheme } from "vuetify/lib/composables/theme";
</script>
