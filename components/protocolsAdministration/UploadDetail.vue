<template>
  <div v-if="!loading">
    <v-text-field
      :label="$t('protocolAdministration.protocolOverview.tagLabel')"
      readonly
      variant="plain"
      :model-value="uploadData.tag"
    />
    <inline-select
      :label="$t('protocolAdministration.protocolOverview.examTypeLabel')"
      :items="
        Object.values(DocumentType).map((type) => {
          return { value: type, title: $t(DocumentTypeToLocalizationId[type]) };
        })
      "
      :model-value="uploadData.document.type"
      @update:model-value="(e) => updateData({ type: e })"
    />
    <v-text-field
      :label="$t('protocolAdministration.protocolOverview.lecturesLabel')"
      readonly
      variant="plain"
      :model-value="getCombinedNameString(uploadData.document.lectures)"
    />
    <v-text-field
      :label="$t('protocolAdministration.protocolOverview.examinerLabel')"
      readonly
      variant="plain"
      :model-value="getCombinedNameString(uploadData.document.examiners)"
    />
    <inline-edit
      :label="$t('protocolAdministration.protocolOverview.examDateLabel')"
      type="date"
      :model-value="uploadData.document.date"
      @update:model-value="(e) => updateData({ date: e })"
    />
    <v-text-field
      :label="$t('protocolAdministration.protocolOverview.uploadDateLabel')"
      readonly
      variant="plain"
      :model-value="uploadData.created"
    />
    <v-text-field
      :label="$t('protocolAdministration.protocolOverview.pageCountLabel')"
      readonly
      variant="plain"
      :model-value="uploadData.document.numPages"
    />
    <v-text-field
      :label="$t('protocolAdministration.protocolOverview.documentStateLabel')"
      readonly
      variant="plain"
      :model-value="uploadData.state"
    />
    <inline-edit
      :label="$t('protocolAdministration.protocolOverview.semesterLabel')"
      :model-value="uploadData.document.semester"
      @update:model-value="(e) => updateData({ semester: e })"
    />
    <inline-edit
      :label="$t('protocolAdministration.protocolOverview.publicCommentLabel')"
      :model-value="uploadData.document.publicComment"
    />
    <inline-edit
      :label="
        $t('protocolAdministration.protocolOverview.internalCommentLabel')
      "
      :model-value="uploadData.document.internalComment"
    />
    <v-btn
      :disabled="
        uploadData.state === UploadState.Approved &&
        uploadData.document.rating === Rating.Excellent
      "
    >
      {{
        $t(
          "protocolAdministration.protocolOverview.publishAsExcellentButtonLabel"
        )
      }}
    </v-btn>
    <v-btn
      :disabled="
        uploadData.state === UploadState.Approved &&
        uploadData.document.rating === Rating.Neutral
      "
    >
      {{
        $t(
          "protocolAdministration.protocolOverview.publishAsNeutralButtonLabel"
        )
      }}
    </v-btn>
    <v-btn
      :disabled="
        uploadData.state === UploadState.Approved &&
        uploadData.document.rating === Rating.NeedsImprovement
      "
    >
      {{
        $t(
          "protocolAdministration.protocolOverview.acceptAsNeedsImprovementButtonLabel"
        )
      }}
    </v-btn>
    <v-btn :disabled="uploadData.state === UploadState.Rejected"
      >Ablehnen
    </v-btn>
    <v-btn :disabled="uploadData.state === UploadState.Pending">
      {{
        $t(
          "protocolAdministration.protocolOverview.resetDocumentStateButtonLabel"
        )
      }}
    </v-btn>
  </div>
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import InlineEdit from "~/components/core/inlineEdit.vue";
import InlineSelect from "~/components/core/inlineSelect.vue";
import { useFragment } from "~/model/generated";
import { graphql } from "~/model/generated/gql";
import {
  DocumentType,
  Rating,
  UploadDetailDataFragmentDoc,
  UploadState,
} from "~/model/generated/graphql";
import { getCombinedNameString } from "~/utils/DataParsingService";
import { DocumentTypeToLocalizationId } from "~/utils/DocumentType";

const props = defineProps({ uploadId: { type: String, required: true } });
const { $toast } = useNuxtApp();
const { t } = useI18n();
graphql(`
  fragment UploadDetailData on DocumentUpload {
    tag
    id
    state
    created
    depositAvailable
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
`);

const { result, loading } = useQuery(
  graphql(`
    query getUploadDetailBaseData($uploadId: UploadId!) {
      uploadsById(ids: [$uploadId]) {
        ...UploadDetailData
      }
    }
  `),
  { uploadId: props.uploadId }
);
const uploadData = computed(() =>
  useFragment(UploadDetailDataFragmentDoc, result.value?.uploadsById[0] ?? {})
);

const { mutate, onDone } = useMutation(
  graphql(`
    mutation updateDocument(
      $id: UploadId!
      $data: RestrictedDocumentUpdateInput
    ) {
      updateUploadData(uploadId: $id, data: $data) {
        __typename
        ... on DocumentUpload {
          ...UploadDetailData
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `)
);
onDone((result) => {
  useCatchError(result, (data) => {
    const resultData = data.updateUploadData;

    if (resultData.__typename === "DocumentUpload") {
      const detailData = useFragment(UploadDetailDataFragmentDoc, resultData);
      //TODO visualize change
      $toast.success(
        t("protocolAdministration.protocolOverview.uploadUpdatedToastMessage", {
          uploadTag: detailData.tag,
        })
      );
    } else {
      $toast.error(resultData.errorCode + " - " + resultData.msg);
    }
  });
});
const updateData = (updatedData: {
  type?: DocumentType;
  date?: string;
  semester?: string;
}) => {
  mutate({
    id: props.uploadId,
    data: {
      date: uploadData.value.document.date,
      examinerIds: getCombinedIds(uploadData.value.document.examiners),
      lectureIds: getCombinedIds(uploadData.value.document.lectures),
      semester: uploadData.value.document.semester,
      type: uploadData.value.document.type,
      ...updatedData,
    },
  });
};
</script>
