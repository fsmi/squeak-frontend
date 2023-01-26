<template>
  <div v-if="!loading">
    <v-text-field
      label="Bezeichner"
      readonly
      variant="plain"
      :model-value="uploadData.tag"
    />
    <inline-select
      label="Art der Prüfung"
      :items="
        Object.values(DocumentType).map((type) => {
          return { value: type, title: DocumentTypeToDiplayName[type] };
        })
      "
      :model-value="uploadData.document.type"
      @update:model-value="(e) => updateData({ type: e })"
    />
    <v-text-field
      label="Vorlesungen"
      readonly
      variant="plain"
      :model-value="getCombinedNameString(uploadData.document.lectures)"
    />
    <v-text-field
      label="Prüfer"
      readonly
      variant="plain"
      :model-value="getCombinedNameString(uploadData.document.examiners)"
    />
    <inline-edit
      label="Datum"
      type="date"
      :model-value="uploadData.document.date"
      @update:model-value="(e) => updateData({ date: e })"
    />
    <v-text-field
      label="Hochgeladen"
      readonly
      variant="plain"
      :model-value="uploadData.created"
    />
    <v-text-field
      label="Seiten"
      readonly
      variant="plain"
      :model-value="uploadData.document.numPages"
    />
    <v-text-field
      label="Zustand"
      readonly
      variant="plain"
      :model-value="uploadData.state"
    />
    <inline-edit
      label="Semester"
      :model-value="uploadData.document.semester"
      @update:model-value="(e) => updateData({ semester: e })"
    />
    <inline-edit
      label="Öffentlicher Kommentar"
      :model-value="uploadData.document.publicComment"
    />
    <inline-edit
      label="Interner Kommentar"
      :model-value="uploadData.document.internalComment"
    />
    <v-btn
      :disabled="
        uploadData.state === UploadState.Approved &&
        uploadData.document.rating === Rating.Excellent
      "
    >
      Auszeichnen und Veröffentlichen
    </v-btn>
    <v-btn
      :disabled="
        uploadData.state === UploadState.Approved &&
        uploadData.document.rating === Rating.Neutral
      "
    >
      Veröffentlichen
    </v-btn>
    <v-btn
      :disabled="
        uploadData.state === UploadState.Approved &&
        uploadData.document.rating === Rating.NeedsImprovement
      "
    >
      Nicht Veröffentlichen und Akzeptieren
    </v-btn>
    <v-btn :disabled="uploadData.state === UploadState.Rejected"
      >Ablehnen</v-btn
    >
    <v-btn :disabled="uploadData.state === UploadState.Pending"
      >Status Zurücksetzen</v-btn
    >
  </div>
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { computed } from "vue";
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
import { DocumentTypeToDiplayName } from "~/utils/DocumentType";

const props = defineProps({ uploadId: { type: String, required: true } });
const { $toast } = useNuxtApp();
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
    mutation updateDocument($id: UploadId!, $data: RestrictedDocumentInput) {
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
      $toast.success('Upload "' + detailData.tag + '" gespeichert');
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
