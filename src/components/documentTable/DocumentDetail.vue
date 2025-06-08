<template>
  <v-progress-linear v-if="loading || !document" indeterminate />
  <div v-else>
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
    <v-container v-if="document.metadata.length > 0">
      <v-row>
        <v-col class="font-weight-bold text-h6">{{
          $t("documentSelection.documentDetail.metadataTitle")
        }}</v-col>
      </v-row>
      <v-row>
        <template
          v-for="{ key, sm, md } in documentDetailMetadataOrder[document.type]"
          :key="key"
        >
          <v-col
            v-if="(metadatas ?? {})[key]"
            class="d-flex justify-center align-center ma-0 px-2 pt-2"
            :sm="sm"
            :md="md"
          >
            <component
              :is="metadataFormComponents[key]"
              v-if="(metadatas ?? {})[key]"
              class="mt-2"
              :metadata="
                parseMetadataPair(
                  metadatas![key],
                  $metadata.metadatas.value[document.type],
                )
              "
              :sizes="{ sm: 12, cols: 12 }"
              :multiple="key === 'course_list'"
              density="compact"
              readonly
              simple
              hide-details
            />
          </v-col>
        </template>
      </v-row>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable";
import { graphql } from "@/model/generated";
import { computed, watch } from "vue";
import { type MetadataPair } from "@/model/generated/graphql";
import { parseMetadataPair } from "@/utils/MetadataOperation";
import { storeToRefs } from "pinia";
import { useMetadata } from "@/stores/metadata";
import { metadataFormComponents } from "@/utils/MetadataFormComponents";
import { documentDetailMetadataOrder } from "@/config/constants";

const $metadata = storeToRefs(useMetadata());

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
        type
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
const metadatas = computed(
  () =>
    document.value?.metadata.reduce(
      (acc, cur) => {
        acc[cur.key] = cur;
        return acc;
      },
      {} as { [key: string]: MetadataPair },
    ),
);
</script>

<style scoped></style>
