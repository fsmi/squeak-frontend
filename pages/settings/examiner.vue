<template>
  <div>
    <v-text-field v-model="examinerFilter" label="Upload Filter" clearable />
    <v-table>
      <thead>
        <tr>
          <th class="text-left">#</th>
          <th class="text-left">Verifiziert</th>
          <th class="text-left">Angezeigter Name</th>
          <th class="text-left">Nachname</th>
          <th class="text-left">Vorname</th>
          <th class="text-left">Institut</th>
        </tr>
      </thead>
      <tbody>
        <ExaminerLine
          v-for="(examiner, index) in filteredExaminers"
          :examinerData="examiner"
          :index="index + 1"
          @update:examinerData="updateExaminer"
        />
      </tbody>
    </v-table>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useQuery } from "@vue/apollo-composable";
import gql from "graphql-tag";
import ExaminerLine from "~/components/examinerOverview/examinerLine.vue";

const examinerFilter = ref<string>("");
const { result } = useQuery(
  gql`
    query examiners {
      examiners {
        displayName
        id
        institute
        name
        prename
        validated
      }
    }
  `,
  { tagString: examinerFilter.value }
);

const examiners = computed(() => result.value?.examiners || []);
const filteredExaminers = computed(
  () =>
    examiners.value.filter((ex) =>
      ex.displayName.toLowerCase().includes(examinerFilter.value.toLowerCase())
    ) || []
);
const updateExaminer = (examiner) => {
  examiners[examiners.value.map((ex) => ex.id).indexOf(examiner.id)] = examiner;
};
</script>
