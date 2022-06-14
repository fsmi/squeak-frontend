<template>
  {{tagIds}}
  <br>

  <v-table>
    <thead>
    <tr>
      <th class="text-left">
        #
      </th>
      <th class="text-left">
        Icons
      </th>
      <th class="text-left">
        Lectures
      </th>
      <th class="text-left">
        Examiors
      </th>
      <th class="text-left">
        Semester
      </th>
      <th class="text-left">
        Pages
      </th>
    </tr>
    </thead>
    <tbody>
    <tr
      v-for="(item, index) in documents"
      :key="item.id"
    >
      <td>{{ index + 1 }}</td>
      <td>
        <v-icon
          v-if="item.commonType === DocumentType.ORAL_EXAM"
          :icon="mdiMessage"
        />
        <v-icon
          v-else-if="item.commonType === DocumentType.WRITTEN_EXAM"
           :icon="mdiLeadPencil"
        />
        <v-icon
          v-else
          :icon="mdiBatteryUnknown"
        />
        <v-icon
            v-if="item.rating === Rating.EXCELLENT"
            large
            color="green darken-2"
            :icon="mdiSeal"
        />
        <v-icon
            v-else-if="item.rating === Rating.NEEDS_IMPROVEMENT"
            large
            color="green darken-2"
            :icon="mdiThumbDown"
        />
      </td>
      <td>{{ item.lectures?.map(x => x.displayName).join(', ') }}</td>
      <td>{{ item.examiners?.map(x => x.displayName).join(', ') }}</td>
      <td>{{ item.semester }}</td>
      <td>{{ item.numPages }}</td>
    </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">

  import {useQuery} from '@vue/apollo-composable'
  import gql from "graphql-tag";
  import { mdiMessage, mdiLeadPencil, mdiBatteryUnknown, mdiSeal, mdiThumbDown  } from '@mdi/js'
  import { DocumentType } from '~/models/DocumentType';
  import { Rating} from "~/models/Rating";
  const props = defineProps({
    tagIds: []
  })
  const TagQuery = gql`
  query documentData {
    documents(cursor: null , filters: []){
        results {
            __typename
            id
            commonType
            lectures {
                displayName
            }
            examiners {
                displayName
            }
            numPages
            semester
            rating

        }
    }
}
`
  const DocType = DocumentType

  const {
    result,
    loading,
  } = useQuery<any, any>(TagQuery, {}, {
    //prefetch: false, // prefetch: false will fetch on client
  })
  const documents = computed(() =>  result.value.documents.results||[])

</script>

<style scoped></style>