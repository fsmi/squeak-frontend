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
        @update:model-value="(value) => saveExaminer({ name: value })"
      />
    </td>
    <td>
      <inline-edit
        :model-value="examinerData.prename"
        @update:model-value="(value) => saveExaminer({ prename: value })"
      />
    </td>
    <td>
      <inline-edit
        :model-value="examinerData.institute"
        @update:model-value="(value) => saveExaminer({ institute: value })"
      />
    </td>
  </tr>
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";
import {
  mdiAccountCheck,
  mdiCheckboxMarkedCircleOutline,
  mdiCloseCircleOutline,
} from "@mdi/js";
import { useMutation } from "@vue/apollo-composable";
import InlineEdit from "~/components/core/inlineEdit.vue";
import { useCatchError } from "~/composables/ResultWrapper";
import { graphql } from "~/model/generated";
import { Examiner, ExaminerInput } from "~/model/generated/graphql";
import { DeepPick } from "~/utils/DeepPick";

const emit = defineEmits(["update:examinerData"]);
const props = defineProps({
  examinerData: {
    type: Object as () => DeepPick<
      Examiner,
      "id" | "validated" | "displayName" | "name" | "prename" | "institute"
    >,
    required: true,
  },
  index: { type: Number, required: true },
});
const { $toast, $t } = useNuxtApp();
const { mutate: mutateExaminer, onDone: onDoneMutateExaminer } = useMutation(
  graphql(`
    mutation updateExaminer(
      $examinerId: ExaminerId!
      $examinerData: ExaminerUpdateInput!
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
  useCatchError(result, (data) => {
    const resultData = data.updateExaminer;

    if (resultData.__typename === "Examiner") {
      emit("update:examinerData", resultData);
      $toast.success(
        $t("settings.examiners.examinerUpdateToastMessage", {
          examinerName: resultData.displayName,
        })
      );
    } else {
      $toast.error(resultData.errorCode + " - " + resultData.msg);
    }
  });
});

const saveExaminer = (updatedData: Partial<ExaminerInput>) => {
  mutateExaminer({
    examinerId: props.examinerData.id,
    examinerData: {
      institute: {
        value: updatedData.institute ?? props.examinerData.institute,
      },
      name: updatedData.name ?? props.examinerData.name,
      prename: {
        value: updatedData.prename ?? props.examinerData.prename,
      },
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
  useCatchError(result, (data) => {
    const resultData = data.validateExaminer;

    if (resultData.__typename === "Examiner") {
      emit("update:examinerData", { ...props.examinerData, validated: true });
      $toast.success(
        $t("settings.examiners.examinerValidatedToastMessage", {
          examinerName: resultData.displayName,
        })
      );
    } else {
      $toast.error(resultData.errorCode + " - " + resultData.msg);
    }
  });
});
const validateExaminer = () =>
  mutateValidateExaminer({ examinerId: props.examinerData.id });
</script>
