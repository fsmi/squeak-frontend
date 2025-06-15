<template>
  <div v-if="!loading">
    <div class="d-flex flex-column">
      <v-container class="w-100 d-block">
        <v-row class="d-flex flex-column flex-sm-row attributes">
          <v-col
            v-for="(a, index) in data"
            :key="index"
            :sm="a.sm ?? 12"
            :md="a.md ?? 4"
          >
            <inline-edit
              v-if="a.display.type === 'edit'"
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
              @update:model-value="a.display.update"
            />
            <inline-autocomplete
              v-else-if="a.display.type === 'autocomplete'"
              :label="$t(a.labelId)"
              :model-value="a.get(uploadData)"
              :items="a.display.items"
              item-title="name"
              item-value="id"
              :filter-keys="[
                'raw.name',
                'raw.aliases',
                'value.name',
                'value.aliases',
              ]"
              return-object
              @update:model-value="a.display.update"
            >
              <template #chip="{ props: chipProps, item }">
                <v-chip
                  v-bind="chipProps"
                  :color="getColorForTag(item.raw)"
                  style="min-width: max-content"
                >
                  <v-icon :icon="getIconForTag(item.raw)" />
                  {{ item.raw.name }}
                </v-chip>
              </template>
            </inline-autocomplete>
          </v-col>
        </v-row>
      </v-container>
      <v-container
        class="actions w-100 d-flex flex-column align-self-center"
        style="min-width: max-content"
      >
        <v-btn-group style="min-width: max-content">
          <v-btn
            v-if="
              uploadData.state === UploadState.Approved &&
              uploadData.document.public === true
            "
            style="min-width: max-content"
            color="primary"
            @click="() => updateUploadState(UploadState.Approved, false)"
          >
            {{ $t("protocolAdministration.stateChange.acceptAndDontPublish") }}
          </v-btn>
          <v-btn
            v-else
            style="min-width: max-content"
            color="primary"
            @click="() => updateUploadState(UploadState.Approved, true)"
          >
            {{ $t("protocolAdministration.stateChange.acceptAndPublish") }}
          </v-btn>
          <v-btn color="primary" variant="tonal" style="min-width: max-content">
            <v-icon :icon="mdiChevronDown"></v-icon>

            <v-menu activator="parent">
              <v-list>
                <v-list-item
                  v-if="uploadData.state !== UploadState.Approved"
                  @click="() => updateUploadState(UploadState.Approved, false)"
                >
                  {{
                    $t(
                      "protocolAdministration.stateChange.acceptAndDontPublish",
                    )
                  }}
                </v-list-item>
                <v-list-item
                  v-if="uploadData.state !== UploadState.Pending"
                  @click="() => updateUploadState(UploadState.Pending, false)"
                >
                  {{ $t("protocolAdministration.stateChange.resetState") }}
                </v-list-item>

                <v-list-item
                  v-if="uploadData.state !== UploadState.Rejected"
                  @click="() => updateUploadState(UploadState.Rejected, false)"
                >
                  {{
                    $t("protocolAdministration.stateChange.declineButtonLabel")
                  }}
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
import { mdiChevronDown } from "@mdi/js";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import InlineAutocomplete from "@/components/core/inlineAutocomplete.vue";
import InlineEdit from "@/components/core/inlineEdit.vue";
import InlineSelect from "@/components/core/inlineSelect.vue";
import { useMutationResult } from "@/utils/ResultWrapper";
import { graphql } from "@/model/generated/gql";
import {
  DocumentType,
  Rating,
  UploadState,
  type DocumentUpdateInput,
  type DocumentUpload,
} from "@/model/generated/graphql";
import {
  getColorForTag,
  getIconForTag,
  type TagSearchOption,
} from "@/services/tagService";
import { DocumentTypeToLocalizationId } from "@/utils/DocumentType";
import { useToasts } from "@/stores/toasts";
import { RatingToLocalizationId } from "@/utils/Rating";
import { updateDocumentDataMutation } from "@/utils/DocumentData";

const TAG = "UploadDetail";

const props = defineProps({
  uploadId: { type: String, required: true },
  lectureTags: { type: Object as () => TagSearchOption[], required: true },
  examinerTags: { type: Object as () => TagSearchOption[], required: true },
});
const $toast = useToasts();
const { t } = useI18n();

const { result, loading, refetch } = useQuery(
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
          public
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
const emits = defineEmits(["update:stateChange"]);

const _updateDocumentDataMutation = updateDocumentDataMutation();
useMutationResult(_updateDocumentDataMutation, (data) => {
  const resultData = data.updateDocumentData;

  if (
    resultData.__typename === "OralExam" ||
    resultData.__typename === "WrittenExam"
  ) {
    refetch();
    info(TAG, `Sucessfully updated document data`).then(() =>
      debug(TAG, `Mutation result`, resultData),
    );
    $toast.success(
      t("protocolAdministration.protocolOverview.uploadUpdatedToastMessage", {
        uploadTag: uploadData.value?.tag,
      }),
    );
  } else {
    error(TAG, `Failed updating document data`, resultData);
    $toast.error(resultData.errorCode + " - " + resultData.msg);
  }
});

const updateDocumentData = async (update: DocumentUpdateInput) => {
  info(TAG, `Attempting to update document data`, update);
  _updateDocumentDataMutation.mutate({
    documentId: uploadData.value.document.id,
    documentData: update,
  });
};

const updateUploadMutation = useMutation(
  graphql(`
    mutation updateUploadState(
      $uploadId: UploadId!
      $public: Boolean!
      $state: UploadStateInput!
    ) {
      updateUploadState(
        public: $public
        uploadId: $uploadId
        uploadInput: $state
      ) {
        __typename
        ... on DocumentUpload {
          tag
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);
useMutationResult(updateUploadMutation, (data) => {
  const resultData = data.updateUploadState;

  if (resultData.__typename === "DocumentUpload") {
    emits("update:stateChange");
    refetch();
    info(TAG, `Sucessfully uploaded document for ${props.uploadId}`).then(() =>
      debug(TAG, `Mutation result`, resultData),
    );
    $toast.success(
      t("protocolAdministration.protocolOverview.uploadUpdatedToastMessage", {
        uploadTag: uploadData.value?.tag,
      }),
    );
  } else {
    error(TAG, `Failed uploading document for ${props.uploadId}`, resultData);
    $toast.error(resultData.errorCode + " - " + resultData.msg);
  }
});
const updateUploadState = async (
  state: UploadState,
  isPublic: boolean = false,
) => {
  info(TAG, `Attempting to upload document for ${props.uploadId}`, {
    state,
    isPublic,
  });
  updateUploadMutation.mutate({
    uploadId: uploadData.value.id,
    public: isPublic,
    state: { state },
  });
};

type DisplaySelect = {
  type: "select";
  items: { value: string; title: string }[];
  update: (value: string) => void;
};
type DisplayAutocomplete = {
  type: "autocomplete";
  items: TagSearchOption[];
  update: (value: TagSearchOption[]) => void;
};
type DisplayEdit = {
  type: "edit";
  format?: string;
  update: (value: string) => void;
};
type DisplayStyle = DisplayAutocomplete | DisplaySelect | DisplayEdit;
type DisplayAttribute = {
  labelId: string;
  display: DisplayStyle;
  sm?: number;
  md?: number;
  get: (value: (typeof uploadData)["value"]) => unknown;
};
const data: DisplayAttribute[] = [
  {
    labelId: "protocolAdministration.protocolOverview.lecturesLabel",
    get: (value) =>
      value.document.lectures.map((lec) =>
        props.lectureTags.find((tag) => tag.id === lec.id),
      ),
    md: 12,
    display: {
      type: "autocomplete",
      items: props.lectureTags,
      update: (value: TagSearchOption[]) =>
        updateDocumentData({ lectureIds: value.map((tag) => tag.id) }),
    },
  },
  {
    labelId: "protocolAdministration.protocolOverview.examinerLabel",
    get: (value) =>
      value.document.examiners.map((ex) =>
        props.examinerTags.find((tag) => tag.id === ex.id),
      ),
    md: 12,
    display: {
      type: "autocomplete",
      items: props.examinerTags,
      update: (value: TagSearchOption[]) =>
        updateDocumentData({ examinerIds: value.map((tag) => tag.id) }),
    },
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
      update: (value: string) =>
        updateDocumentData({ type: value as DocumentType }),
    },
  },
  {
    labelId: "protocolAdministration.protocolOverview.examDateLabel",
    get: (value) => value.document.date,
    display: {
      type: "edit",
      format: "date",
      update: (value: string) => updateDocumentData({ date: value }),
    },
  },
  {
    labelId: "protocolAdministration.protocolOverview.semesterLabel",
    get: (value) => value.document.semester,
    display: {
      type: "edit",
      update: (value: string) => updateDocumentData({ semester: value }),
    },
  },
  {
    labelId: "protocolAdministration.protocolOverview.ratingLabel",
    get: (value) => value.document.rating,
    display: {
      type: "select",
      items: Object.values(Rating).map((type) => {
        return {
          value: type,
          title: t(RatingToLocalizationId[type]),
        };
      }),
      update: (value: string) =>
        updateDocumentData({ rating: value as Rating }),
    },
  },
  {
    labelId: "protocolAdministration.protocolOverview.publicCommentLabel",
    get: (value) => value.document.publicComment,
    md: 12,
    display: {
      type: "edit",
      update: (value: string) =>
        updateDocumentData({ publicComment: { value } }),
    },
  },
  {
    labelId: "protocolAdministration.protocolOverview.internalCommentLabel",
    get: (value) => value.document.internalComment,
    md: 12,
    display: {
      type: "edit",
      update: (value: string) =>
        updateDocumentData({ internalComment: { value } }),
    },
  },
];
</script>
