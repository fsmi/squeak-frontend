<template>
  <div>
    <v-text-field
      v-model="examinerFilter"
      :label="$t('settings.examiners.filterLabel')"
      clearable
    />
    <v-table>
      <thead>
        <tr>
          <th>
            <v-btn
              :icon="mdiPlaylistPlus"
              @click="() => (isAdding = !isAdding)"
            />
          </th>
          <th>
            {{ $t("settings.examiners.examinerTable.verifiedColumnLabel") }}
          </th>
          <th>
            {{ $t("settings.examiners.examinerTable.displayNameColumnLabel") }}
          </th>
          <th>
            {{ $t("settings.examiners.examinerTable.lastNameColumnLabel") }}
          </th>
          <th>
            {{ $t("settings.examiners.examinerTable.firstNameColumnLabel") }}
          </th>
          <th>
            {{ $t("settings.examiners.examinerTable.instituteColumnLabel") }}
          </th>
          <th />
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
          <td />
        </tr>
        <ExaminerLine
          v-for="(examiner, index) in filteredExaminers"
          :key="examiner.id"
          :examiner-data="examiner"
          :index="index + 1"
          @update:examiner-data="updateExaminer"
          @delete:examiner="deleteExaminer"
        />
      </tbody>
    </v-table>
  </div>
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";
import { mdiPlaylistPlus, mdiPlus } from "@mdi/js";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { computed, ref } from "vue";
import ExaminerLine from "~/components/examinerOverview/examinerLine.vue";
import { graphql } from "~/model/generated";
import { Examiner, Permission } from "~/model/generated/graphql";

definePageMeta({
  access: [Permission.CreateData, Permission.ValidateData],
});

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
  useCatchError(result, (data) => {
    const resultData = data.createExaminer;

    if (resultData.__typename === "Examiner") {
      examiners.value.push(resultData);
      newExaminerData.value = JSON.parse(JSON.stringify(defaultExaminerDate));
      $toast.success('Prüfer "' + resultData.displayName + '" hinzugefügt');
    } else {
      $toast.error(resultData.errorCode + " - " + resultData.msg);
    }
  });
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
const updateExaminer = (examiner: Examiner) => {
  examiners.value[
    examiners.value.map((examiner) => examiner.id).indexOf(examiner.id)
  ] = examiner;
};
const deleteExaminer = (examinerId: string) => {
  if (!result.value) return;
  result.value.examiners = examiners.value.filter(
    (examiner) => examiner.id != examinerId
  );
  examiners.value.map((examiner) => examiner.id).indexOf(examinerId);
};
</script>
