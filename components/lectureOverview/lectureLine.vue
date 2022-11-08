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
        v-model="lectureData.displayName"
        @update:modelValue="saveLecture"
      />
    </td>
    <td>
      <inline-select
        v-model="lectureData.faculty.id"
        :items="faculties"
        item-value="id"
        item-title="displayName"
        @update:modelValue="saveLecture"
      />
    </td>
    <td>
      <inline-edit
        v-model="lectureData.comment"
        @update:modelValue="saveLecture"
      />
    </td>
    <td>
      <inline-combobox
        v-model="lectureData.aliases"
        @update:modelValue="saveAliases"
      />
    </td>
  </tr>
</template>

<script setup lang="ts">
import gql from "graphql-tag";
import {
  mdiCheckboxMarkedCircleOutline,
  mdiCloseCircleOutline,
  mdiCalendarCheck,
} from "@mdi/js";
import InlineEdit from "~/components/core/inlineEdit.vue";
import InlineSelect from "~/components/core/inlineSelect.vue";
import { useMutation } from "@vue/apollo-composable";
import { useNuxtApp } from "#app";
import InlineCombobox from "~/components/core/inlineCombobox.vue";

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
  lectureData: Object as () => Lecture,
  index: Number,
  faculties: Object as () => { id: string; displayName: string }[],
});
const { $toast } = useNuxtApp();
const { mutate: mutateLecture, onDone: onDoneMutateLecture } = useMutation(gql`
  mutation updateLecture($lectureId: LectureId!, $lectureData: LectureInput!) {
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
`);

onDoneMutateLecture((result) => {
  const data = result.data.updateLecture;
  if (data.__typename === "Lecture") {
    emit("update:lectureData", data);
    $toast.success('Vorlesung "' + data.displayName + '" gespeichert');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});
const { mutate: mutateAliases, onDone: onDoneMutateAliases } = useMutation(gql`
  mutation updateAliases($lectureId: LectureId!, $lectureAliases: [String!]!) {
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
`);

onDoneMutateAliases((result) => {
  const data = result.data.updateLectureAliases;
  if (data.__typename === "Lecture") {
    emit("update:lectureData", data);
    $toast.success('Vorlesung "' + data.displayName + '" gespeichert');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});

const saveAliases = () => {
  mutateAliases({
    lectureId: props.lectureData.id,
    lectureAliases: props.lectureData.aliases,
  });
};

const saveLecture = () => {
  mutateLecture({
    lectureId: props.lectureData.id,
    lectureData: {
      faculty: props.lectureData.faculty.id,
      name: props.lectureData.displayName,
      comment: props.lectureData.comment,
    },
  });
};

const { mutate: mutateValidateLecture, onDone: onDoneValidateLecture } =
  useMutation(gql`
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
  `);
onDoneValidateLecture((result) => {
  const data = result.data.validateLecture;
  if (data.__typename === "Lecture") {
    props.lectureData.validated = true;
    emit("update:lectureData", props.lectureData);
    $toast.success('Vorlesung "' + data.displayName + '" verifiziert');
  } else {
    $toast.error(data.errorCode + " - " + data.msg);
  }
});
const validateLecture = () =>
  mutateValidateLecture({ lectureId: props.lectureData.id });
</script>
