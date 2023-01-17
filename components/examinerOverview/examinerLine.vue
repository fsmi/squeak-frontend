<template>
  <tr :key="examinerData.id">
    <td>{{ index }}</td>
    <td>
      <v-icon
        :icon="
          examinerData.validated
            ? mdiCheckboxMarkedCircleOutline
            : mdiCloseCircleOutline
        "
      />
      <v-btn
        v-if="!examinerData.validated"
        :icon="mdiAccountCheck"
        @click="validateExaminer"
      />
    </td>
    <td>{{ examinerData.displayName }}</td>
    <td>
      <inline-edit
        :model-value="examinerData.name"
        @update:model-value="saveExaminer"
      />
    </td>
    <td>
      <inline-edit
        :model-value="examinerData.prename"
        @update:model-value="saveExaminer"
      />
    </td>
    <td>
      <inline-edit
        :model-value="examinerData.institute"
        @update:model-value="saveExaminer"
      />
    </td>
  </tr>
</template>

<script setup lang="ts">
import {
  mdiCheckboxMarkedCircleOutline,
  mdiCloseCircleOutline,
  mdiAccountCheck,
} from "@mdi/js";
import { useMutation } from "@vue/apollo-composable";
import { useNuxtApp } from "#app";
import InlineEdit from "~/components/core/inlineEdit.vue";
import { graphql } from "~/model/generated";

interface Examiner {
  displayName: string;
  id: string;
  institute: string;
  name: string;
  prename: string;
  validated: boolean;
}

const emit = defineEmits(["update:examinerData"]);
const props = defineProps({
  examinerData: { type: Object as () => Examiner, required: true },
  index: { type: Number, required: true },
});
const { $toast } = useNuxtApp();
const { mutate: mutateExaminer, onDone: onDoneMutateExaminer } = useMutation(
  graphql(`
    mutation updateExaminer(
      $examinerId: ExaminerId!
      $examinerData: ExaminerInput!
    ) {
      updateExaminer(examinerId: $examinerId, data: $examinerData) {
        __typename
        ... on Examiner {
          id
          displayName
          name
          prename
          institute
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

onDoneMutateExaminer((result) => {
  const data = result.data.updateExaminer;
  if (data.__typename === "Examiner") {
    emit("update:examinerData", data);
    $toast.success('Prüfer "' + data.displayName + '" gespeichert');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});

const saveExaminer = () => {
  mutateExaminer({
    examinerId: props.examinerData.id,
    examinerData: {
      institute: props.examinerData.institute,
      name: props.examinerData.name,
      prename: props.examinerData.prename,
    },
  });
};

const { mutate: mutateValidateExaminer, onDone: onDoneValidateExaminer } =
  useMutation(
    graphql(`
      mutation validateExaminer($examinerId: ExaminerId!) {
        validateExaminer(examinerId: $examinerId) {
          __typename
          ... on Examiner {
            displayName
          }
          ... on Error {
            errorCode
            msg
          }
        }
      }
    `)
  );
onDoneValidateExaminer((result) => {
  const data = result.data.validateExaminer;
  if (data.__typename === "Examiner") {
    emit("update:examinerData", { ...props.examinerData, validated: true });
    $toast.success('Prüfer "' + data.displayName + '" verifiziert');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});
const validateExaminer = () =>
  mutateValidateExaminer({ examinerId: props.examinerData.id });
</script>
