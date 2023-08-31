<template>
  <NuxtLayout>
    <v-expansion-panels>
      <expandable-upload-body
        v-for="(upload, index) in uploads"
        :key="index"
        :upload="upload"
        :index="index + 1"
      >
        <ProtocolDetail
          :upload-id="upload.id"
          :lecture-tags="lectureTags"
          :examiner-tags="examinerTags"
        />
      </expandable-upload-body>
    </v-expansion-panels>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable";
import { computed } from "vue";
import ExpandableUploadBody from "~/components/protocolsAdministration/ExpandableUploadBody.vue";
import { graphql } from "~/model/generated/gql";
import { Permission } from "~/model/generated/graphql";
import {
  getTagsFromExaminers,
  getTagsFromLectures,
} from "~/services/tagService";
import ProtocolDetail from "~/components/protocolsAdministration/UploadDetail.vue";

definePageMeta({
  access: [Permission.ValidateData],
});

const { result: basicData } = useQuery(
  graphql(`
    query getProtocolBasicData {
      examiners(validated: null) {
        id
        displayName
        validated
      }
      lectures(validated: null) {
        id
        aliases
        displayName
        validated
      }
    }
  `),
);
const { result } = useQuery(
  graphql(`
    query getProtocolsBaseData {
      uploads(filters: []) {
        results {
          id
          created
          state
          tag
          depositAvailable
          document {
            type
            lectures {
              displayName
              validated
            }
            examiners {
              displayName
              validated
            }
          }
        }
      }
    }
  `),
);
const uploads = computed(() => result.value?.uploads.results ?? []);
const examinerTags = computed(() =>
  getTagsFromExaminers(basicData.value?.examiners ?? []),
);
const lectureTags = computed(() =>
  getTagsFromLectures(basicData.value?.lectures ?? []),
);
</script>
