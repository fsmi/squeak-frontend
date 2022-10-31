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
        v-model="examinerData.name"
        @update:modelValue="saveExaminer"
      />
    </td>
    <td>
      <inline-edit
        v-model="examinerData.prename"
        @update:modelValue="saveExaminer"
      />
    </td>
    <td>
      <inline-edit
        v-model="examinerData.institute"
        @update:modelValue="saveExaminer"
      />
    </td>
  </tr>
</template>

<script setup lang="ts">
import gql from "graphql-tag";
import {
  mdiCheckboxMarkedCircleOutline,
  mdiCloseCircleOutline,
  mdiAccountCheck,
} from "@mdi/js";
import InlineEdit from "~/components/core/inlineEdit.vue";
import { useMutation } from "@vue/apollo-composable";
import { useNuxtApp } from "#app";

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
  examinerData: Object as () => Examiner,
  index: Number,
});
const { $toast } = useNuxtApp();
const { mutate: mutateExaminer, onDone: onDoneMutateExaminer } =
  useMutation(gql`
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
  `);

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
  useMutation(gql`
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
  `);
onDoneValidateExaminer((result) => {
  const data = result.data.validateExaminer;
  if (data.__typename === "Examiner") {
    props.examinerData.validated = true;
    emit("update:examinerData", props.examinerData);
    $toast.success('Prüfer "' + data.displayName + '" verifiziert');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});
const validateExaminer = () =>
  mutateValidateExaminer({ examinerId: props.examinerData.id });
</script>
