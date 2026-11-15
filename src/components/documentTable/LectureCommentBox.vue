<!-- The lecture comment box displays all lecture comments for given documents. -->

<template>
  <v-alert v-if="lectures.length > 0" type="info">
    <v-alert-title>{{
      $t("documentSelection.documentTable.commentBoxTitle")
    }}</v-alert-title>
    <v-list bg-color="transparent" density="compact">
      <v-list-item
        v-for="lecture in lectures"
        :key="lecture.id"
        style="padding: 0"
      >
        <v-list-item-title
          ><b>{{ lecture.displayName }}</b></v-list-item-title
        >
        <markdown-renderer :markdown="lecture.comment ?? ''" />
      </v-list-item>
    </v-list>
  </v-alert>
  <v-alert v-if="availableRewards.length > 0" class="mt-2" type="info">
    <v-alert-title>{{
      $t("documentSelection.documentTable.rewardsAvailableBoxTitle")
    }}</v-alert-title>
    <div class="d-flex align-center ga-4">
      <span>
        {{ $t("documentSelection.documentTable.rewardsAvailableBoxDesc") }}
      </span>
      <v-menu open-on-hover>
        <template #activator="{ props: _props }">
          <v-btn
            v-bind="_props"
            variant="flat"
            color="secondary-fixed-dim"
            density="comfortable"
            size="small"
            :text="
              $t(
                'documentSelection.documentTable.rewardsAvailableBoxFurtherInfo.label',
              )
            "
          />
        </template>
        <v-card
          :title="
            $t(
              'documentSelection.documentTable.rewardsAvailableBoxFurtherInfo.cardTitle',
            )
          "
        >
          <v-card-text>
            {{
              $t(
                "documentSelection.documentTable.rewardsAvailableBoxFurtherInfo.desc",
                { reward: "5 €" },
              )
            }}
            <ul class="ps-8">
              <li>
                {{
                  $t(
                    "documentSelection.documentTable.rewardsAvailableBoxFurtherInfo.requirements1",
                  )
                }}
              </li>
              <li>
                {{
                  $t(
                    "documentSelection.documentTable.rewardsAvailableBoxFurtherInfo.requirements2",
                  )
                }}
              </li>
              <li>
                {{
                  $t(
                    "documentSelection.documentTable.rewardsAvailableBoxFurtherInfo.requirements3",
                  )
                }}
              </li>
            </ul>
            {{
              $t(
                "documentSelection.documentTable.rewardsAvailableBoxFurtherInfo.payoutNotice",
              )
            }}
          </v-card-text>
        </v-card>
      </v-menu>
    </div>
    <v-row>
      <v-col> </v-col>
      <v-col> </v-col>
    </v-row>
    <template
      v-for="{ lecture, rewards } in availableRewards"
      :key="lecture.id"
    >
      <v-list
        v-if="Object.keys(rewards).length > 0"
        bg-color="transparent"
        density="compact"
      >
        <v-list-item style="padding: 0">
          <v-list-item-title
            ><b>{{ lecture.displayName }}</b></v-list-item-title
          >
          <v-list-item-subtitle>
            <template
              v-for="documentType in Object.keys(rewards)"
              :key="documentType"
            >
              <v-row>
                <v-col class="ma-0">{{
                  $t(DocumentTypeToLocalizationId[documentType as DocumentType])
                }}</v-col>
                <template
                  v-for="(lang, index) in rewards[documentType as DocumentType]"
                  :key="index"
                >
                  <v-col v-if="lang">
                    <language-icon
                      :language="Language[fromAPILanguageCode(lang)]"
                    />
                  </v-col>
                </template>
              </v-row>
            </template>
          </v-list-item-subtitle>
        </v-list-item>
        <v-list-item v-if="rewards.otherRewards">
          <v-chip v-for="(lang, index) in rewards.otherRewards" :key="index" />
        </v-list-item>
      </v-list>
    </template>
  </v-alert>
</template>

<script setup lang="ts">
import MarkdownRenderer from "@/composable/MarkdownRenderer.vue";
import { DocumentType, type Lecture } from "@/model/generated/graphql";
import {
  DocumentTypeToLocalizationId,
  type PerDocument,
} from "@/utils/DocumentType";
import {
  fromAPILanguageCode,
  Language,
  type LanguageCodes,
} from "@/utils/Locale";
import { computed } from "vue";
import LanguageIcon from "../iconsWithTooltip/LanguageIcon.vue";

const lectures = computed(() => {
  const entries = props.documents
    .flatMap((document) => document.lectures)
    .filter(
      (lecture) =>
        lecture.comment !== undefined &&
        lecture.comment !== null &&
        lecture.comment!.trim() !== "",
    )
    .map((lecture) => [lecture.id, lecture]);
  // Construct an object to remove duplicates
  return Object.values(Object.fromEntries(entries)) as LectureBoxInfo[];
});

const availableRewards = computed(() => {
  const transformLecture = (lecture: LectureBoxInfo) => {
    const languageRewards = lecture.availableRewards
      .filter(
        (reward) =>
          reward.documentType !== undefined && reward.language !== undefined,
      )
      .reduce(
        (acc, cur) => ({
          ...acc,
          [cur.documentType!]: [
            ...(acc[cur.documentType!] ?? []),
            cur.language,
          ],
        }),
        {} as PerDocument<LanguageCodes[]>,
      );

    const filteredLanguageRewards = Object.fromEntries(
      Object.entries(languageRewards).filter(
        ([_, v]) => v.filter((vs) => !!vs).length > 0,
      ),
    );

    return filteredLanguageRewards;
  };
  const rewards = lectures.value
    .filter((lecture) => lecture.availableRewards.length > 0)
    .map((lecture) => ({ lecture, rewards: transformLecture(lecture) }))
    .filter(({ rewards }) => Object.keys(rewards).length > 0)
    .reduce(
      (acc, { lecture, rewards }) => {
        acc[lecture.id] = { lecture, rewards };
        return acc;
      },
      {} as {
        [id: Lecture["id"]]: {
          lecture: LectureBoxInfo;
          rewards: ReturnType<typeof transformLecture>;
        };
      },
    );
  return Object.values(rewards);
});
type LectureBoxInfo = Pick<
  Lecture,
  "id" | "displayName" | "comment" | "availableRewards"
>;
type DocumentsProp = Array<{
  lectures: LectureBoxInfo[];
}>;

const props = defineProps<{
  documents: DocumentsProp;
}>();
</script>
