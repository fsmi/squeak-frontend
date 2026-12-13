<template>
  <v-container>
    <v-row>
      <v-col sm="6" cols="12">
        <DateForm
          :date="model.startTime"
          :label="
            $t(
              'informationBannerAdministration.informationBannerStartTimeLabel',
            )
          "
          type="datetime"
          variant="outlined"
          hide-details
          @update:model-value="
            if ($event) {
              model.startTime = $event;
            }
          "
        />
      </v-col>
      <v-col sm="6" cols="12">
        <DateForm
          :date="model.endTime"
          :label="
            $t('informationBannerAdministration.informationBannerEndTimeLabel')
          "
          type="datetime"
          variant="outlined"
          clearable
          hide-details
          @update:model-value="
            if ($event) {
              model.endTime = $event;
            } else {
              model.endTime = undefined;
            }
          "
        />
      </v-col>
      <v-col sm="6" cols="12">
        <DateForm
          :date="model.visibleAfter"
          :label="
            $t(
              'informationBannerAdministration.informationBannerVisibleAfterLabel',
            )
          "
          type="datetime"
          variant="outlined"
          clearable
          hide-details
          @update:model-value="
            if ($event) {
              model.visibleAfter = $event;
            } else {
              model.visibleAfter = undefined;
            }
          "
        />
      </v-col>

      <v-col sm="6" cols="12">
        <v-tooltip
          :text="
            $t('informationBannerAdministration.informationBannerTypeTooltip')
          "
          location="end"
        >
          <template #activator="{ props: activatorProps }">
            <v-select
              v-model="model.type"
              :label="
                $t(
                  `informationBannerAdministration.informationBannerTypeSelectLabel`,
                )
              "
              variant="outlined"
              :density="undefined"
              :items="Object.values(InformationBannerType)"
              v-bind="activatorProps"
            >
              <template #selection="{ item }">
                {{
                  $t(
                    `informationBannerAdministration.informationBannerType.${item.value}`,
                  )
                }}
              </template>
              <template #item="{ props: _props, item }">
                <v-list-item
                  v-bind="_props"
                  :title="
                    $t(
                      `informationBannerAdministration.informationBannerType.${item.value}`,
                    )
                  "
                >
                </v-list-item>
              </template>
            </v-select>
          </template>
        </v-tooltip>
      </v-col>
      <template v-for="language in Object.keys(Language)" :key="language">
        <v-col cols="12">
          <TextForm
            :text="
              model.texts[toAPILanguageCode(language as LanguageKeys)].title
            "
            hide-details
            :label="
              $t(
                `informationBannerAdministration.informationBannerTitleLabel`,
                { lang: toAPILanguageCode(language as LanguageKeys) },
              )
            "
            @update:model-value="
              model.texts[toAPILanguageCode(language as LanguageKeys)].title =
                $event
            "
          />
        </v-col>
        <v-col cols="12">
          <CommentForm
            :comment="
              model.texts[toAPILanguageCode(language as LanguageKeys)].text
            "
            hide-details
            :label="
              $t(`informationBannerAdministration.informationBannerTextLabel`, {
                lang: toAPILanguageCode(language as LanguageKeys),
              })
            "
            @update:model-value="
              model.texts[toAPILanguageCode(language as LanguageKeys)].text =
                $event
            "
          />
        </v-col>
      </template>
      <v-btn
        v-if="$auth[Permission.DeleteInformationBanners]"
        :text="
          $t('informationBannerAdministration.deleteInformationBannerButton')
        "
        :prepend-icon="mdiDelete"
        variant="flat"
        color="primary"
        @click="deleteBanner()"
      />
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import DateForm from "@/components/form/DateForm.vue";
import { DateTime } from "luxon";
import CommentForm from "@/components/form/CommentForm.vue";
import { Language, type LanguageKeys, toAPILanguageCode } from "@/utils/Locale";
import type { Banner } from "./InformationBannerAdministration.vue";
import { ref } from "vue";
import {
  InformationBannerType,
  Permission,
} from "@/model/generated/graphql.js";
import TextForm from "../form/TextForm.vue";
import { graphql } from "@/model/generated/gql.js";
import { useMutationResult } from "@/utils/ResultWrapper.js";
import { useMutation } from "@vue/apollo-composable/compat";
import { useToasts } from "@/stores/toasts.js";
import { useI18n } from "vue-i18n";
import { mdiDelete } from "@mdi/js";
import { useAuth } from "@/stores/auth.js";
import { watch } from "vue";

const TAG = "InformationBannerAdministrationDetail";
const { t: $t } = useI18n();
const $auth = useAuth();
const { banner } = defineProps<{ banner: Banner }>();
const emit = defineEmits<{
  (e: "onDelete"): void;
  (e: "onUpdate", banner: Banner): void;
}>();
const defaultTexts = Object.fromEntries(
  Object.keys(Language).map((lang) => [
    toAPILanguageCode(lang as LanguageKeys),
    { title: "" },
  ]),
) as Banner["texts"];
const model = ref({
  startTime: banner.startTime
    ? (DateTime.fromISO(banner.startTime) as DateTime)
    : DateTime.now(),
  endTime: banner.endTime
    ? (DateTime.fromISO(banner.endTime) as DateTime)
    : undefined,
  visibleAfter: banner.visibleAfter
    ? (DateTime.fromISO(banner.visibleAfter) as DateTime)
    : undefined,
  texts: banner.texts ?? defaultTexts,
  type: banner.type ?? InformationBannerType.Info,
});

const deleteMutation = useMutation(
  graphql(`
    mutation DeleteInformationBanner(
      $deleteInformationBannerId: InformationBannerId!
    ) {
      deleteInformationBanner(id: $deleteInformationBannerId) {
        ... on InformationBanner {
          id
        }
        ... on InvalidIdError {
          invalidId
          msg
          errorCode
          dataKind
        }
      }
    }
  `),
);

useMutationResult(deleteMutation, (result) => {
  const resultData = result.deleteInformationBanner;

  if (resultData.__typename === "InformationBanner") {
    debug(TAG, `Successfully deleted information banner ${resultData.id}`);
    useToasts().success(
      $t("informationBannerAdministration.bannerDeletedToastMessage"),
    );
    emit("onDelete");
  } else if (resultData.__typename === "InvalidIdError") {
    error(TAG, `Could not delete banner`, resultData);
    useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
  }
});

const updateMutation = useMutation(
  graphql(`
    mutation UpdateInformationBanner(
      $updateInformationBannerId: InformationBannerId!
      $type: InformationBannerType
      $texts: [InformationBannerTextInput!]!
      $startTime: DateTime
      $endTime: DateTime
      $visibleAfter: DateTime
    ) {
      updateInformationBanner(
        id: $updateInformationBannerId
        type: $type
        texts: $texts
        startTime: $startTime
        endTime: $endTime
        visibleAfter: $visibleAfter
      ) {
        ... on InformationBanner {
          id
          creationTime
          startTime
          endTime
          visibleAfter
          type
          texts {
            languageCode
            text
            title
          }
        }
        ... on InvalidIdError {
          errorCode
          msg
          dataKind
          invalidId
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `),
);

useMutationResult(updateMutation, (result) => {
  const resultData = result.updateInformationBanner;

  if (resultData.__typename === "InformationBanner") {
    debug(TAG, `Successfully updated information banner ${resultData.id}`);
    useToasts().success(
      $t("informationBannerAdministration.bannerUpdatedToastMessage"),
    );
    emit("onUpdate", {
      ...resultData,
      texts: Object.fromEntries(
        resultData.texts.map(({ languageCode, title, text }) => [
          languageCode,
          { title, text },
        ]),
      ) as Banner["texts"],
    });
  } else if (
    resultData.__typename === "InvalidIdError" ||
    resultData.__typename === "GeneralError"
  ) {
    error(TAG, `Could not update banner`, resultData);
    useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
  }
});

const deleteBanner = () => {
  deleteMutation.mutate({ deleteInformationBannerId: banner.id });
};

const updateBanner = () => {
  updateMutation.mutate({
    updateInformationBannerId: banner.id,
    ...model.value,
    startTime: model.value.startTime.toISO(),
    endTime: model.value.endTime?.toISO(),
    visibleAfter: model.value.visibleAfter?.toISO(),
    type: model.value.type,
    texts: Object.entries(model.value.texts).map(([languageCode, texts]) => ({
      languageCode,
      ...texts,
    })),
  });
};

watch(model, () => updateBanner(), { deep: true });
</script>
