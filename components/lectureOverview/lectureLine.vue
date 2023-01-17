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
        @update:model-value="(value) => saveLecture({ faculty: value })"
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
import {
  mdiCheckboxMarkedCircleOutline,
  mdiCloseCircleOutline,
  mdiCalendarCheck,
} from "@mdi/js";
import { useMutation } from "@vue/apollo-composable";
import { useNuxtApp } from "#app";
import InlineEdit from "~/components/core/inlineEdit.vue";
import InlineSelect from "~/components/core/inlineSelect.vue";
import InlineCombobox from "~/components/core/inlineCombobox.vue";
import { graphql } from "~/model/generated";

interface Lecture {
  displayName: string;
  id: string;
  aliases: string[];
  comment: string;
  faculty: {
    id: string;
  };
  validated: boolean;
}

const emit = defineEmits(["update:lectureData"]);
const props = defineProps({
  lectureData: { type: Object as () => Lecture, required: true },
  index: { type: Number, required: true },
  faculties: {
    type: Object as () => { id: string; displayName: string }[],
    required: true,
  },
});
const { $toast } = useNuxtApp();
const { mutate: mutateLecture, onDone: onDoneMutateLecture } = useMutation(
  graphql(`
    mutation updateLecture(
      $lectureId: LectureId!
      $lectureData: LectureInput!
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
  const data = result.data.updateLecture;
  if (data.__typename === "Lecture") {
    emit("update:lectureData", data);
    $toast.success('Vorlesung "' + data.displayName + '" gespeichert');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});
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
  const data = result.data.updateLectureAliases;
  if (data.__typename === "Lecture") {
    emit("update:lectureData", data);
    $toast.success('Vorlesung "' + data.displayName + '" gespeichert');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});

const saveAliases = (aliases: string[]) => {
  mutateAliases({
    lectureId: props.lectureData.id,
    lectureAliases: aliases,
  });
};

const saveLecture = (updatedData: object) => {
  mutateLecture({
    lectureId: props.lectureData.id,
    lectureData: {
      faculty: props.lectureData.faculty.id,
      name: props.lectureData.displayName,
      comment: props.lectureData.comment,
      ...updatedData,
    },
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
  const data = result.data.validateLecture;
  if (data.__typename === "Lecture") {
    emit("update:lectureData", { ...props.lectureData, validated: true });
    $toast.success('Vorlesung "' + data.displayName + '" verifiziert');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});
const validateLecture = () =>
  mutateValidateLecture({ lectureId: props.lectureData.id });
</script>
