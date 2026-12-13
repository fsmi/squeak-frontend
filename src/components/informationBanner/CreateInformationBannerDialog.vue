<template>
  <v-dialog v-model="isActive" max-width="800">
    <template #activator="{ props: _props }">
      <slot name="activator" :props="_props" />
    </template>
    <template #default>
      <v-card
        :title="
          $t('informationBannerAdministration.createInformationBannerTitle')
        "
      >
        <v-card-text>
          <v-form>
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
                      $t(
                        'informationBannerAdministration.informationBannerEndTimeLabel',
                      )
                    "
                    type="datetime"
                    variant="outlined"
                    hide-details
                    @update:model-value="
                      if ($event) {
                        model.endTime = $event;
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
                    hide-details
                    @update:model-value="
                      if ($event) {
                        model.visibleAfter = $event;
                      }
                    "
                  />
                </v-col>

                <v-col sm="6" cols="12">
                  <v-tooltip
                    :text="
                      $t(
                        'informationBannerAdministration.informationBannerTypeTooltip',
                      )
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
                <template
                  v-for="language in Object.keys(Language)"
                  :key="language"
                >
                  <v-col cols="12">
                    <TextForm
                      :text="
                        model.texts[toAPILanguageCode(language as LanguageKeys)]
                          .title
                      "
                      hide-details
                      :label="
                        $t(
                          `informationBannerAdministration.informationBannerTitleLabel`,
                          { lang: toAPILanguageCode(language as LanguageKeys) },
                        )
                      "
                      @update:model-value="
                        model.texts[
                          toAPILanguageCode(language as LanguageKeys)
                        ].title = $event
                      "
                    />
                  </v-col>
                  <v-col cols="12">
                    <CommentForm
                      :comment="
                        model.texts[toAPILanguageCode(language as LanguageKeys)]
                          .text
                      "
                      hide-details
                      :label="
                        $t(
                          `informationBannerAdministration.informationBannerTextLabel`,
                          { lang: toAPILanguageCode(language as LanguageKeys) },
                        )
                      "
                      @update:model-value="
                        model.texts[
                          toAPILanguageCode(language as LanguageKeys)
                        ].text = $event
                      "
                    />
                  </v-col>
                </template>
              </v-row>
            </v-container>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-btn
            :text="
              $t(
                'informationBannerAdministration.createInformationBannerButton',
              )
            "
            color="inverse-primary"
            variant="flat"
            :disabled="
              !$auth[Permission.CreateInformationBanners] ||
              model.type === undefined ||
              model.startTime === undefined
            "
            @click="() => create()"
          />
        </v-card-actions>
      </v-card>
    </template>
  </v-dialog>
</template>

<script setup lang="ts">
import { Permission, InformationBannerType } from "@/model/generated/graphql";
import { ref } from "vue";
import { DateTime } from "luxon";
import DateForm from "@/components/form/DateForm.vue";
import CommentForm from "@/components/form/CommentForm.vue";
import { Language, toAPILanguageCode, type LanguageKeys } from "@/utils/Locale";
import { useAuth } from "@/stores/auth";
import type { Banner } from "./InformationBannerAdministration.vue";
import TextForm from "../form/TextForm.vue";
import { graphql } from "@/model/generated/gql.js";
import { useMutation } from "@vue/apollo-composable/compat";
import { useMutationResult } from "@/utils/ResultWrapper.js";
import { useToasts } from "@/stores/toasts.js";
import { useI18n } from "vue-i18n";

const TAG = "CreateInformationBannerDialog";

const $auth = useAuth();
const props = defineProps<Partial<Banner>>();

const isActive = ref(false);

const emit = defineEmits<{
  (e: "created", banner: Banner): void;
}>();
const defaultTexts = Object.fromEntries(
  Object.keys(Language).map((lang) => [
    toAPILanguageCode(lang as LanguageKeys),
    { title: "" },
  ]),
) as Banner["texts"];

const model = ref({
  startTime: props.startTime
    ? (DateTime.fromISO(props.startTime) as DateTime)
    : DateTime.now(),
  endTime: props.endTime
    ? (DateTime.fromISO(props.endTime) as DateTime)
    : undefined,
  visibleAfter: props.visibleAfter
    ? (DateTime.fromISO(props.visibleAfter) as DateTime)
    : undefined,
  texts: props.texts ?? defaultTexts,
  type: props.type ?? InformationBannerType.Info,
});

const createMutation = useMutation(
  graphql(`
    mutation CreateInformationBanner(
      $startTime: DateTime!
      $endTime: DateTime
      $texts: [InformationBannerTextInput!]!
      $visibleAfter: DateTime
      $type: InformationBannerType!
    ) {
      createInformationBanner(
        startTime: $startTime
        endTime: $endTime
        texts: $texts
        visibleAfter: $visibleAfter
        type: $type
      ) {
        ... on InformationBanner {
          creationTime
          endTime
          id
          startTime
          texts {
            languageCode
            title
            text
          }
          type
          visibleAfter
        }
        ... on InvalidIdError {
          dataKind
          errorCode
          invalidId
          msg
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `),
);

const { t: $t } = useI18n();

useMutationResult(createMutation, (result) => {
  const resultData = result.createInformationBanner;

  if (resultData.__typename === "InformationBanner") {
    const data: Banner = {
      ...resultData,
      texts: resultData.texts.reduce(
        (acc, cur) => ({
          ...acc,
          [cur.languageCode]: { title: cur.title, text: cur.text },
        }),
        {} as Banner["texts"],
      ),
    };
    emit("created", data);
    debug(TAG, `Successfully created banner`, {
      data: resultData,
    });
    useToasts().success(
      $t("informationBannerAdministration.bannerCreatedToastMessage"),
    );
    isActive.value = false;
  } else if (
    // This is always true, but TS won't narrow down for some reason
    resultData.__typename === "GeneralError" ||
    resultData.__typename === "InvalidIdError"
  ) {
    error(TAG, `Information banner could not be created`, { resultData });
    useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
  }
});

const create = () => {
  const startTime = model.value.startTime?.toISO();
  if (!startTime) {
    return;
  }
  createMutation.mutate({
    startTime: startTime,
    endTime: model.value.endTime?.toISO(),
    texts: Object.entries(model.value.texts).map(([lang, texts]) => ({
      ...texts,
      languageCode: lang,
    })),
    type: model.value.type,
    visibleAfter: model.value.visibleAfter?.toISO(),
  });
};
</script>
