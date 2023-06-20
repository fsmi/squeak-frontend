<template>
  <div>
    <v-text-field
      v-model="tagFilter"
      :label="$t('depositSelector.filterLabel')"
      clearable
    />
    <v-table>
      <thead>
        <tr>
          <th class="text-left">{{ $t("depositSelector.tagColumnLabel") }}</th>
          <th class="text-left">
            {{ $t("depositSelector.lecturesColumnLabel") }}
          </th>
          <th class="text-left">
            {{ $t("depositSelector.moneyValueColumnLabel") }}
          </th>
          <th class="text-left">{{ $t("depositSelector.dateColumnLabel") }}</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="deposit in result?.deposits.results"
          :key="deposit.id"
          @click="emit('select', deposit.id)"
        >
          <td>{{ deposit.tag }}</td>
          <td>{{ getCombinedNameString(deposit.lectures) }} hi</td>
          <td>
            <v-chip> {{ (deposit.value / 100000).toLocaleString() }}€ </v-chip>
          </td>
          <td>{{ toCustomLocaleDateString(new Date(deposit.created)) }}</td>
        </tr>
      </tbody>
    </v-table>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable";
import { ref, watch } from "vue";
import { graphql } from "~/model/generated";
import { getCombinedNameString } from "~/utils/DataParsingService";

const props = defineProps({
  initialTagFilter: { type: String, default: "" },
  lectureIds: { type: Object as () => string[], required: true },
});

const emit = defineEmits(["select"]);

const tagFilter = ref(props.initialTagFilter);

const { result, refetch } = useQuery(
  graphql(`
    query getDeposits($tagString: String, $lectureIds: [LectureId!]!) {
      deposits(filters: [{ tag: $tagString }, { lectureIds: $lectureIds }]) {
        results {
          id
          tag
          created
          value
          lectures {
            displayName
          }
        }
      }
    }
  `),
  {
    tagString: tagFilter.value ?? "",
    lectureIds: props.lectureIds,
  }
);

watch(tagFilter, () =>
  refetch({ tagString: tagFilter.value ?? "", lectureIds: props.lectureIds })
);
</script>
