<template>
  <div v-if="!loading">
    <div class="d-flex flex-column flex-sm-row">
      <v-container class="w-50 d-block">
        <v-row class="d-flex flex-column flex-sm-row attributes">
          <v-col
            v-for="(a, index) in data"
            :key="index"
            :sm="a.sm ?? 12"
            :md="a.md ?? 4"
          >
            <v-text-field
              v-if="a.display.type === 'field'"
              :label="$t(a.labelId)"
              variant="outlined"
              disabled
              :model-value="a.get(uploadData)"
            />
            <inline-edit
              v-else-if="a.display.type === 'edit'"
              :label="$t(a.labelId)"
              variant="outlined"
              :type="a.display.format"
              :density="undefined"
              :model-value="a.get(uploadData)"
              @update:model-value="a.display.update"
            />
            <inline-select
              v-else-if="a.display.type === 'select'"
              :label="$t(a.labelId)"
              :items="a.display.items"
              :model-value="a.get(uploadData)"
              variant="outlined"
              @update:model-value="(e) => updateData({ type: e })"
            />
          </v-col>
        </v-row>
      </v-container>
      <v-container class="actions w-25 d-flex flex-column align-self-center">
        <v-btn-group>
          <v-btn
            v-if="uploadData.state !== UploadState.Pending"
            @click="() => updateData({}, { state: UploadState.Pending })"
          >
            {{
              $t(
                "protocolAdministration.protocolOverview.resetDocumentStateButtonLabel",
              )
            }}
          </v-btn>
          <v-btn
            v-else
            @click="
              () =>
                updateData(
                  { rating: Rating.Neutral },
                  { state: UploadState.Approved },
                )
            "
          >
            {{
              $t(
                "protocolAdministration.protocolOverview.publishAsNeutralButtonLabel",
              )
            }}
          </v-btn>
          <v-btn color="primary">
            <v-icon :icon="mdiChevronDown"></v-icon>

            <v-menu activator="parent">
              <v-list>
                <v-list-item
                  v-if="
                    uploadData.state !== UploadState.Approved ||
                    uploadData.document.rating !== Rating.Excellent
                  "
                >
                  <v-btn
                    @click="
                      () =>
                        updateData(
                          { rating: Rating.Excellent },
                          { state: UploadState.Approved },
                        )
                    "
                  >
                    {{
                      $t(
                        "protocolAdministration.protocolOverview.publishAsExcellentButtonLabel",
                      )
                    }}
                  </v-btn>
                </v-list-item>
                <v-list-item
                  v-if="
                    uploadData.state !== UploadState.Pending &&
                    (uploadData.state !== UploadState.Approved ||
                      uploadData.document.rating !== Rating.Neutral)
                  "
                >
                  <v-btn
                    @click="
                      () =>
                        updateData(
                          { rating: Rating.Neutral },
                          { state: UploadState.Approved },
                        )
                    "
                  >
                    {{
                      $t(
                        "protocolAdministration.protocolOverview.publishAsNeutralButtonLabel",
                      )
                    }}
                  </v-btn>
                </v-list-item>

                <v-list-item
                  v-if="
                    uploadData.state !== UploadState.Approved ||
                    uploadData.document.rating !== Rating.NeedsImprovement
                  "
                >
                  <v-btn
                    @click="
                      () =>
                        updateData(
                          { rating: Rating.NeedsImprovement },
                          { state: UploadState.Approved },
                        )
                    "
                  >
                    {{
                      $t(
                        "protocolAdministration.protocolOverview.acceptAsNeedsImprovementButtonLabel",
                      )
                    }}
                  </v-btn>
                </v-list-item>

                <v-list-item v-if="uploadData.state !== UploadState.Rejected">
                  <v-btn
                    @click="
                      () => updateData({}, { state: UploadState.Rejected })
                    "
                  >
                    {{
                      $t(
                        "protocolAdministration.protocolOverview.declineButtonLabel",
                      )
                    }}
                  </v-btn>
                </v-list-item>
              </v-list>
            </v-menu>
          </v-btn>
        </v-btn-group>
      </v-container>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import InlineEdit from "~/components/core/inlineEdit.vue";
import InlineSelect from "~/components/core/inlineSelect.vue";
import { graphql } from "~/model/generated/gql";
import {
  DocumentType,
  DocumentUpdateInput,
  DocumentUpload,
  Rating,
  UploadState,
  UploadStateInput,
} from "~/model/generated/graphql";
import { getCombinedNameString } from "~/utils/DataParsingService";
import { DocumentTypeToLocalizationId } from "~/utils/DocumentType";
import { mdiChevronDown } from "@mdi/js";

const props = defineProps({ uploadId: { type: String, required: true } });
const { $toast } = useNuxtApp();
const { t } = useI18n();

const { result, loading } = useQuery(
  graphql(`
    query getUploadDetailBaseData($uploadId: UploadId!) {
      uploadsById(ids: [$uploadId]) {
        tag
        id
        state
        created
        depositAvailable
        rewardAvailable
        deposit {
          id
        }
        document {
          id
          date
          numPages
          type
          publicComment
          rating
          internalComment
          semester
          examiners {
            displayName
            id
          }
          lectures {
            displayName
            id
          }
        }
      }
    }
  `),
  { uploadId: props.uploadId },
);
const uploadData = computed(
  () => result.value?.uploadsById[0] ?? ({} as DocumentUpload),
);

const { mutate, onDone } = useMutation(
  graphql(`
    mutation updateDocument(
      $uploadId: UploadId!
      $documentId: DocumentId!
      $data: DocumentUpdateInput!
      $state: UploadStateInput!
    ) {
      updateDocumentData(documentId: $documentId, data: $data) {
        __typename
        ... on Document {
          id
          date
          numPages
          type
          publicComment
          rating
          internalComment
          semester
          examiners {
            displayName
            id
          }
          lectures {
            displayName
            id
          }
        }
        ... on Error {
          errorCode
          msg
        }
      }
      updateUploadState(uploadId: $uploadId, uploadInput: $state) {
        __typename
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);
onDone((result) => {
  useCatchError(result, (data) => {
    const resultData = data.updateDocumentData;
    const stateData = data.updateUploadState;

    if (
      (resultData.__typename === "OralExam" ||
        resultData.__typename === "WrittenExam") &&
      stateData.__typename === "DocumentUpload"
    ) {
      //TODO visualize change
      $toast.success(
        t("protocolAdministration.protocolOverview.uploadUpdatedToastMessage", {
          uploadTag: uploadData.value?.tag,
        }),
      );
    } else {
      if (
        resultData.__typename === "GeneralError" ||
        resultData.__typename === "InvalidIdError"
      ) {
        $toast.error(`${resultData.errorCode} - ${resultData.msg}`);
      }
      if (
        stateData.__typename === "GeneralError" ||
        stateData.__typename === "InvalidIdError"
      ) {
        $toast.error(`${stateData.errorCode} - ${stateData.msg}`);
      }
    }
  });
});
const updateData = (
  updatedData: DocumentUpdateInput,
  state: UploadStateInput = {},
) => {
  const uploadedState = {
    state: uploadData.value.state,
    depositAvailable: uploadData.value.depositAvailable,
    rewardAvailable: uploadData.value.rewardAvailable,
  };
  mutate({
    uploadId: props.uploadId,
    documentId: uploadData.value.document.id,
    data: {
      date: uploadData.value.document.date,
      examinerIds: getCombinedIds(uploadData.value.document.examiners),
      lectureIds: getCombinedIds(uploadData.value.document.lectures),
      semester: uploadData.value.document.semester,
      type: uploadData.value.document.type,
      ...updatedData,
    },
    state: {
      ...uploadedState,
      ...state,
    },
  });
};

type DisplayField = {
  type: "field";
};
type DisplaySelect = {
  type: "select";
  items: { value: DocumentType; title: string }[];
};
type DisplayEdit = {
  type: "edit";
  format?: string;
  update: (value: string) => void;
};
type DisplayStyle = DisplayField | DisplaySelect | DisplayEdit;
type DisplayAttribute = {
  labelId: string;
  display: DisplayStyle;
  sm?: number;
  md?: number;
  get: (value: (typeof uploadData)["value"]) => unknown;
};
const data: DisplayAttribute[] = [
  {
    labelId: "protocolAdministration.protocolOverview.tagLabel",
    get: (value) => value.tag,
    display: { type: "field" },
  },
  {
    labelId: "protocolAdministration.protocolOverview.examTypeLabel",
    get: (value) => value.document.type,
    display: {
      type: "select",
      items: Object.values(DocumentType).map((type) => {
        return {
          value: type,
          title: t(DocumentTypeToLocalizationId[type]),
        };
      }),
    },
  },
  {
    labelId: "protocolAdministration.protocolOverview.lecturesLabel",
    get: (value) => getCombinedNameString(value.document.lectures),
    display: { type: "field" },
  },
  {
    labelId: "protocolAdministration.protocolOverview.examinerLabel",
    get: (value) => getCombinedNameString(value.document.examiners),
    display: { type: "field" },
  },
  {
    labelId: "protocolAdministration.protocolOverview.examDateLabel",
    get: (value) => value.document.date,
    display: {
      type: "edit",
      format: "date",
      update: (value: string) => updateData({ date: value }),
    },
  },
  {
    labelId: "protocolAdministration.protocolOverview.uploadDateLabel",
    get: (value) => value.created,
    display: { type: "field" },
  },
  {
    labelId: "protocolAdministration.protocolOverview.pageCountLabel",
    get: (value) => value.document.numPages,
    display: { type: "field" },
  },
  {
    labelId: "protocolAdministration.protocolOverview.semesterLabel",
    get: (value) => value.document.semester,
    display: {
      type: "edit",
      update: (value: string) => updateData({ semester: value }),
    },
  },
  {
    labelId: "protocolAdministration.protocolOverview.publicCommentLabel",
    get: (value) => value.document.publicComment,
    md: 12,
    display: {
      type: "edit",
      update: (value: string) => updateData({ publicComment: { value } }),
    },
  },
  {
    labelId: "protocolAdministration.protocolOverview.internalCommentLabel",
    get: (value) => value.document.internalComment,
    md: 12,
    display: {
      type: "edit",
      update: (value: string) => updateData({ internalComment: { value } }),
    },
  },
];
</script>
