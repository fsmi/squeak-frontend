<template>
  <tr>
    <td>{{ index }}</td>
    <td>
      <v-icon
        :icon="
          lectureData.validated
            ? mdiCheckboxMarkedCircleOutline
            : mdiCloseCircleOutline
        "
      />
      <v-btn
        v-if="!lectureData.validated"
        :icon="mdiCalendarCheck"
        @click="validateLecture"
      />
    </td>
    <td>
      <inline-edit
        :model-value="lectureData.displayName"
        @update:model-value="(value) => saveLecture({ name: value })"
      />
    </td>
    <td>
      <inline-select
        :model-value="lectureData.faculty.id"
        :items="faculties"
        item-value="id"
        item-title="displayName"
        @update:model-value="(value) => saveLecture({ facultyId: value })"
      />
    </td>
    <td>
      <inline-edit
        :model-value="lectureData.comment"
        @update:model-value="(value) => saveLecture({ comment: value })"
      />
    </td>
    <td>
      <inline-combobox
        :model-value="lectureData.aliases"
        @update:model-value="saveAliases"
      />
    </td>
  </tr>
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";
import {
  mdiCalendarCheck,
  mdiCheckboxMarkedCircleOutline,
  mdiCloseCircleOutline,
} from "@mdi/js";
import { useMutation } from "@vue/apollo-composable";
import InlineCombobox from "~/components/core/inlineCombobox.vue";
import InlineEdit from "~/components/core/inlineEdit.vue";
import InlineSelect from "~/components/core/inlineSelect.vue";
import { graphql } from "~/model/generated";
import { Lecture, LectureInput } from "~/model/generated/graphql";
import { DeepPick } from "~/utils/DeepPick";

const emit = defineEmits(["update:lectureData"]);
const props = defineProps({
  lectureData: {
    type: Object as () => DeepPick<
      Lecture,
      "aliases" | "comment" | "displayName" | "id" | "validated" | "faculty.id"
    >,
    required: true,
  },
  index: { type: Number, required: true },
  faculties: {
    type: Object as () => { id: string; displayName: string }[],
    required: true,
  },
});
const { $toast, $t } = useNuxtApp();

const { mutate: mutateLecture, onDone: onDoneMutateLecture } = useMutation(
  graphql(`
    mutation updateLecture(
      $lectureId: LectureId!
      $lectureData: LectureUpdateInput!
    ) {
      updateLecture(lectureId: $lectureId, data: $lectureData) {
        __typename
        ... on Lecture {
          displayName
          id
          aliases
          comment
          faculty {
            id
          }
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

onDoneMutateLecture((result) => {
  useCatchError(result, (data) => {
    const resultData = data.updateLecture;

    if (resultData.__typename === "Lecture") {
      emit("update:lectureData", resultData);
      $toast.success(
        $t("settings.lectures.lectureUpdateToastMessage", {
          lectureName: resultData.displayName,
        })
      );
    } else {
      $toast.error(resultData.errorCode + " - " + resultData.msg);
    }
  });
});

const saveLecture = (updatedData: Partial<LectureInput>) => {
  mutateLecture({
    lectureId: props.lectureData.id,
    lectureData: {
      facultyId: updatedData.facultyId ?? props.lectureData.faculty.id,
      name: updatedData.name ?? props.lectureData.displayName,
      comment: {
        value: updatedData.comment ?? props.lectureData.comment,
      },
    },
  });
};

const { mutate: mutateAliases, onDone: onDoneMutateAliases } = useMutation(
  graphql(`
    mutation updateAliases(
      $lectureId: LectureId!
      $lectureAliases: [String!]!
    ) {
      updateLectureAliases(
        lectureId: $lectureId
        aliases: $lectureAliases
        removeExisting: true
      ) {
        __typename
        ... on Lecture {
          displayName
          id
          aliases
          comment
          faculty {
            id
          }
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

onDoneMutateAliases((result) => {
  useCatchError(result, (data) => {
    const resultData = data.updateLectureAliases;

    if (resultData.__typename === "Lecture") {
      emit("update:lectureData", resultData);
      $toast.success(
        $t("settings.lectures.lectureUpdateToastMessage", {
          lectureName: resultData.displayName,
        })
      );
    } else {
      $toast.error(resultData.errorCode + " - " + resultData.msg);
    }
  });
});

const saveAliases = (aliases: string[]) => {
  mutateAliases({
    lectureId: props.lectureData.id,
    lectureAliases: aliases,
  });
};

const { mutate: mutateValidateLecture, onDone: onDoneValidateLecture } =
  useMutation(
    graphql(`
      mutation validateLecture($lectureId: LectureId!) {
        validateLecture(lectureId: $lectureId) {
          __typename
          ... on Lecture {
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
onDoneValidateLecture((result) => {
  useCatchError(result, (data) => {
    const resultData = data.validateLecture;

    if (resultData.__typename === "Lecture") {
      emit("update:lectureData", { ...props.lectureData, validated: true });
      $toast.success(
        $t("settings.lectures.lectureValidatedToastMessage", {
          lectureName: resultData.displayName,
        })
      );
    } else {
      $toast.error(resultData.errorCode + " - " + resultData.msg);
    }
  });
});
const validateLecture = () =>
  mutateValidateLecture({ lectureId: props.lectureData.id });
</script>
