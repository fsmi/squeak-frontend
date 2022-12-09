<template>
  <div>
    <v-text-field v-model="examinerFilter" label="Prüfer Filter" clearable />
    <v-table>
      <thead>
        <tr>
          <th class="text-left">
            <v-btn
              :icon="mdiPlaylistPlus"
              @click="() => (isAdding = !isAdding)"
            />
          </th>
          <th class="text-left">Verifiziert</th>
          <th class="text-left">Angezeigter Name</th>
          <th class="text-left">Nachname</th>
          <th class="text-left">Vorname</th>
          <th class="text-left">Institut</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="isAdding">
          <td>
            <v-btn
              :icon="mdiPlus"
              @click="() => addExaminer(newExaminerData)"
            />
          </td>
          <td>
            <v-checkbox
              v-model="newExaminerData.validated"
              hide-details
              density="compact"
            />
          </td>
          <td />
          <td>
            <v-text-field
              v-model="newExaminerData.data.name"
              hide-details
              density="compact"
            />
          </td>
          <td>
            <v-text-field
              v-model="newExaminerData.data.prename"
              hide-details
              density="compact"
            />
          </td>
          <td>
            <v-text-field
              v-model="newExaminerData.data.institute"
              hide-details
              density="compact"
            />
          </td>
        </tr>
        <ExaminerLine
          v-for="(examiner, index) in filteredExaminers"
          :key="index"
          :examiner-data="examiner"
          :index="index + 1"
          @update:examiner-data="updateExaminer"
        />
      </tbody>
    </v-table>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { mdiPlus, mdiPlaylistPlus } from "@mdi/js";
import { useNuxtApp } from "#app";
import ExaminerLine from "~/components/examinerOverview/examinerLine.vue";
import { graphql } from "~/gql/generated";

const { $toast } = useNuxtApp();
const examinerFilter = ref<string>("");
const { result } = useQuery(
  graphql(`
    query examiners {
      examiners(validated: null) {
        displayName
        id
        institute
        name
        prename
        validated
      }
    }
  `)
);

const { mutate: addExaminer, onDone } = useMutation(
  graphql(`
    mutation createExaminer($data: ExaminerInput!, $validated: Boolean!) {
      createExaminer(data: $data, validated: $validated) {
        __typename
        ... on Examiner {
          displayName
          id
          institute
          name
          prename
          validated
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
  const data = result.data.createExaminer;
  if (data.__typename === "Examiner") {
    examiners.value.push(data);
    newExaminerData.value = JSON.parse(JSON.stringify(defaultExaminerDate));
    $toast.success('Prüfer "' + data.displayName + '" hinzugefügt');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});
const isAdding = ref<boolean>(false);
const defaultExaminerDate = {
  data: {
    institute: "",
    name: "",
    prename: "",
  },
  validated: false,
};
const newExaminerData = ref<{
  data: {
    institute: string;
    name: string;
    prename: string;
  };
  validated: boolean;
}>(JSON.parse(JSON.stringify(defaultExaminerDate)));
const examiners = computed(() => result.value?.examiners || []);
const filteredExaminers = computed(
  () =>
    examiners.value.filter((ex) =>
      ex.displayName.toLowerCase().includes(examinerFilter.value.toLowerCase())
    ) || []
);
const updateExaminer = (examiner) => {
  examiners.value[examiners.value.map((ex) => ex.id).indexOf(examiner.id)] =
    examiner;
};
</script>
