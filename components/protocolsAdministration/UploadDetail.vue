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
      :model-value="uploadData.publicComment"
    />
    <inline-edit
      label="Interner Kommentar"
      :model-value="uploadData.internalComment"
    />
    <v-btn
      :disabled="
        uploadData.state === UploadState.APPROVED &&
        uploadData.document.rating === Rating.EXCELLENT
      "
    >
      Auszeichnen und Veröffentlichen
    </v-btn>
    <v-btn
      :disabled="
        uploadData.state === UploadState.APPROVED &&
        uploadData.document.rating === Rating.NEUTRAL
      "
    >
      Veröffentlichen
    </v-btn>
    <v-btn
      :disabled="
        uploadData.state === UploadState.APPROVED &&
        uploadData.document.rating === Rating.NEEDS_IMPROVEMENT
      "
    >
      Nicht Veröffentlichen und Akzeptieren
    </v-btn>
    <v-btn :disabled="uploadData.state === UploadState.REJECTED"
      >Ablehnen</v-btn
    >
    <v-btn :disabled="uploadData.state === UploadState.PENDING"
      >Status Zurücksetzen</v-btn
    >
  </div>
</template>

<script setup lang="ts">
import { useMutation, useQuery } from "@vue/apollo-composable";
import { computed } from "vue";
import InlineEdit from "~/components/core/inlineEdit.vue";
import { UploadState } from "~/models/UploadState";
import { Rating } from "~/models/Rating";
import { useNuxtApp } from "#app";
import InlineSelect from "~/components/core/inlineSelect.vue";
import { DocumentType, DocumentTypeToDiplayName } from "~/models/DocumentType";
import { graphql } from "~/gql/generated/gql";
import { getCombinedNameString } from "~/util/DataParsingService";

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
const uploadData = computed(() => result.value.uploadsById[0] ?? {});

const { mutate, onDone } = useMutation(
  graphql(`
    mutation updateDocument($id: UploadId!, $data: RestrictedDocumentInput) {
      updateUploadData(id: $id, data: $data) {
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
  const data = result.data.updateUploadData;
  if (data.__typename === "DocumentUpload") {
    //TODO
    $toast.success('Upload "' + data.tag + '" gespeichert');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});
const updateData = (updatedData: unknown) => {
  console.log(updatedData);
  mutate({
    id: props.uploadId,
    data: {
      date: uploadData.value.document.date,
      examiners: uploadData.value.document.examiners.map((ex) => ex.id),
      lectures: uploadData.value.document.lectures.map((le) => le.id),
      semester: uploadData.value.document.semester,
      type: uploadData.value.document.type,
      ...updatedData,
    },
  });
};
</script>
