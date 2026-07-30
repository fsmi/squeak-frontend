<template>
  <template v-if="translatedBanners.length > 0">
    <v-alert
      v-for="banner in translatedBanners"
      :key="banner.id"
      :type="bannerTypeToAlertType(banner.type)"
      variant="tonal"
      density="comfortable"
      closable
      class="ma-4"
    >

      <div class="d-flex mt-n1 justify-space-between align-center">
        <div class="text-h6 font-weight-medium">
          {{ banner.texts.title }}
        </div>

        <div
          v-if="!$mobile"
          class="text-caption text-medium-emphasis text-no-wrap"
        >
          {{ formatTimeRange(banner.startTime, banner.endTime ?? undefined) }}
        </div>
      </div>
      <div
        v-if="$mobile"
        class="text-caption text-medium-emphasis text-no-wrap"
      >
        {{ formatTimeRange(banner.startTime, banner.endTime ?? undefined) }}
      </div>

      <div class="mt-2">
        {{ banner.texts.text }}
      </div>
    </v-alert>
  </template>
</template>
<script setup lang="ts">
import { graphql } from "@/model/generated";
import { InformationBannerType } from "@/model/generated/graphql";
import type { GraphqlResponseType } from "@/utils/Apollo";
import {
  toAPILanguageCode,
  toCustomLocaleDateTimeString,
  type LanguageCodes,
  type LanguageKeys,
} from "@/utils/Locale";
import { useQueryResult } from "@/utils/ResultWrapper";
import { useQuery } from "@vue/apollo-composable";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useDisplay } from "vuetify/lib/composables/display";

const TAG = "InformationBanners";
const { locale, t: $t } = useI18n();
const $mobile = useDisplay().mobile;

const activeInformationBanners = graphql(`
  query ActiveInformationBanners {
    activeInformationBanners {
      id
      type
      startTime
      endTime
      texts {
        languageCode
        title
        text
      }
    }
  }
`);

type Banner = {
  texts: {
    [lang in LanguageCodes]: {
      title: string;
      text?: string;
    };
  };
} & GraphqlResponseType<
  typeof activeInformationBanners
>["activeInformationBanners"][0];

const bannerTypeToAlertType = (type: InformationBannerType) => {
  if (type === InformationBannerType.Info) {
    return "info";
  } else if (type === InformationBannerType.Alert) {
    return "warning";
  } else {
    return "error";
  }
};

const banners = ref([] as Banner[]);

const query = useQuery(activeInformationBanners);
useQueryResult(
  query,
  (data) => {
    info(TAG, `Successfully fetched document data`);
    banners.value = data.activeInformationBanners.map((banner) => {
      const texts = banner.texts.reduce(
        (acc, cur) => ({
          ...acc,
          [cur.languageCode]: { title: cur.title, text: cur.text },
        }),
        {} as Banner["texts"],
      );
      return { ...banner, texts };
    });
  },
  false,
);

const translatedBanners = computed(() =>
  banners.value.map((banner) => ({
    ...banner,
    texts: banner.texts[toAPILanguageCode(locale.value as LanguageKeys)],
  })),
);
const formatTimeRange = (start: string, end?: string) => {
  if (end !== undefined) {
    return $t("informationBanner.timeRangeEndKnownFormat", {
      start: toCustomLocaleDateTimeString(new Date(start), { long: true }),
      end: toCustomLocaleDateTimeString(new Date(end), {
        long: true,
      }),
    });
  } else {
    return $t("informationBanner.timeRangeEndUnknownFormat", {
      start: toCustomLocaleDateTimeString(new Date(start), { long: true }),
    });
  }
};
</script>
