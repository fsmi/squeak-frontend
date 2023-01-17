<template>
  <div>
    <v-table>
      <thead>
        <tr>
          <th />
          <th>Bezeichner</th>
          <th>Status</th>
          <th>Prüfungen</th>
          <th>Prüfer</th>
          <th>Datum</th>
        </tr>
      </thead>
      <expandable-upload-body
        v-for="(upload, index) in uploads"
        :key="index"
        :upload="upload"
        :index="index + 1"
      />
    </v-table>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable";
import ExpandableUploadBody from "~/components/protocolsAdministration/ExpandableUploadBody.vue";
import { computed } from "vue";
import { graphql } from "~/model/generated/gql";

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
  `)
);
const uploads = computed(() => result.value?.uploads.results ?? []);
</script>
