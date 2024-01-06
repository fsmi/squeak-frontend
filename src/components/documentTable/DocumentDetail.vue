<template>
  <v-progress-linear v-if="loading || !document" indeterminate />
  <div v-else>
    {{ $i18n }}
    <v-text-field
      :label="$t('documentSelection.documentDetail.dateLabel')"
      :model-value="$d(new Date(document.date))"
      readonly
      variant="plain"
      hide-details
    />
    <v-text-field
      v-if="document.publishedOn"
      :label="$t('documentSelection.documentDetail.publishedLabel')"
      :model-value="$d(new Date(document.publishedOn))"
      readonly
      variant="plain"
      hide-details
    />
    <v-text-field
      v-if="document.internalComment"
      :label="$t('documentSelection.documentDetail.internalCommentLabel')"
      :model-value="document.internalComment"
      readonly
      variant="plain"
      hide-details
    />
    <v-text-field
      v-if="document.publicComment"
      :label="$t('documentSelection.documentDetail.publicCommentLabel')"
      :model-value="document.publicComment"
      readonly
      variant="plain"
      hide-details
    />
    <!-- TODO show Metadata-->
  </div>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable";
import { graphql } from "@/model/generated";
import { computed, watch } from "vue";

const props = defineProps({
  documentId: {
    type: String,
    required: true,
  },
});
const { result, loading, refetch } = useQuery(
  graphql(`
    query fetchDocumentDetailData($documentId: DocumentId!) {
      documentsById(ids: [$documentId]) {
        date
        internalComment
        metadata {
          key
          value {
            json
          }
        }
        publicComment
        publishedOn
      }
    }
  `),
  {
    documentId: props.documentId,
  },
  { errorPolicy: "all" },
);
watch(
  () => props.documentId,
  () => {
    refetch({ documentId: props.documentId });
  },
);
const document = computed(() => result.value?.documentsById[0] ?? undefined);
</script>

<style scoped></style>
