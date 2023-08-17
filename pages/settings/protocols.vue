<template>
  <NuxtLayout>
    <v-table>
      <thead>
        <tr>
          <th />
          <th>{{ $t("settings.protocols.protocolTable.tagColumnLabel") }}</th>
          <th>{{ $t("settings.protocols.protocolTable.stateColumnLabel") }}</th>
          <th>
            {{ $t("settings.protocols.protocolTable.lecturesColumnLabel") }}
          </th>
          <th>
            {{ $t("settings.protocols.protocolTable.examinersColumnLabel") }}
          </th>
          <th>{{ $t("settings.protocols.protocolTable.dateColumnLabel") }}</th>
        </tr>
      </thead>
      <expandable-upload-body
        v-for="(upload, index) in uploads"
        :key="index"
        :upload="upload"
        :index="index + 1"
      />
    </v-table>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable";
import { computed } from "vue";
import ExpandableUploadBody from "~/components/protocolsAdministration/ExpandableUploadBody.vue";
import { graphql } from "~/model/generated/gql";
import { Permission } from "~/model/generated/graphql";
definePageMeta({
  access: [Permission.ValidateData],
});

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
</script>
