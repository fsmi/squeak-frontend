<template>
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
        <th />
      </tr>
    </thead>
    <tbody>
      <tr v-for="deposit in result?.deposits.results" :key="deposit.id">
        <td>{{ deposit.tag }}</td>
        <td>{{ getCombinedNameString(deposit.lectures) }} hi</td>
        <td>
          <v-chip> {{ (deposit.value / 100000).toLocaleString() }}€ </v-chip>
        </td>
        <td>{{ toCustomLocaleDateString(new Date(deposit.created)) }}</td>
        <td>
          <v-btn
            :icon="mdiArrowRightBoldBox"
            variant="flat"
            @click="emit('select', deposit.id)"
          />
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
import { mdiArrowRightBoldBox } from "@mdi/js";
import { useQuery } from "@vue/apollo-composable/compat";
import { ref, watch } from "vue";
import { graphql } from "@/model/generated";
import { getCombinedNameString } from "@/utils/DataParsingService";
import { toCustomLocaleDateString } from "@/utils/Locale";

const props = defineProps({
  initialTagFilter: { type: String, default: "" },
  lectureIds: { type: Object as () => string[], default: undefined },
});

const emit = defineEmits(["select"]);

const tagFilter = ref(props.initialTagFilter);

const { result, refetch } = useQuery(
  graphql(`
    query getDeposits($filters: [DepositFilter!]!) {
      deposits(filters: $filters) {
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
    filters: {
      tag: tagFilter.value ?? "",
      lectureIds: props.lectureIds,
    },
  },
);

watch(tagFilter, () =>
  refetch({
    filters: { tag: tagFilter.value ?? "", lectureIds: props.lectureIds },
  }),
);
</script>
