<template>
  <tr v-if="!mobile">
    <td>
      <v-switch
        :model-value="lectureData.validated"
        variant="text"
        density="compact"
        hide-details
        :disabled="
          lectureData.validated || !hasPermission(Permission.ValidateData)
        "
        @update:model-value="
          (event) => {
            if (event) {
              validateConfirmLecture();
            }
          }
        "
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
        @update:model-value="(value) => saveLecture({ comment: { value } })"
      />
    </td>
    <td>
      <inline-combobox
        :model-value="lectureData.aliases"
        @update:model-value="saveAliases"
      />
    </td>
    <td>
      <v-btn
        v-if="hasPermission(Permission.DeleteData)"
        :icon="mdiDelete"
        variant="text"
        @click="deleteConfirmLecture"
      />
    </td>
  </tr>
  <v-expansion-panel v-else>
    <v-expansion-panel-title>
      {{ lectureData.displayName }} &centerdot;
      {{
        faculties.filter((fac) => fac.id === lectureData.faculty.id)[0]
          .displayName
      }}
      <template #actions="{ expanded }">
        <v-btn
          variant="text"
          :icon="
            lectureData.validated
              ? mdiCheckboxMarkedCircleOutline
              : mdiCloseCircleOutline
          "
          :disabled="lectureData.validated"
          @click="
            () => {
              if (
                !lectureData.validated &&
                hasPermission(Permission.ValidateData)
              ) {
                validateConfirmLecture();
              }
            }
          "
        />
        <v-btn
          v-if="hasPermission(Permission.DeleteData)"
          :icon="mdiDelete"
          variant="text"
          @click="deleteConfirmLecture"
        />
        <v-btn
          class="animate"
          :icon="mdiChevronDown"
          :class="expanded ? 'rotate' : ''"
          variant="text"
        />
      </template>
    </v-expansion-panel-title>
    <v-expansion-panel-text>
      <v-container>
        <v-row>
          <inline-edit
            :label="$t('settings.lectures.lectureTable.displayNameColumnLabel')"
            :model-value="lectureData.displayName"
            variant="filled"
            density="default"
            @update:model-value="(value) => saveLecture({ name: value })"
          />
        </v-row>
        <v-row>
          <inline-select
            :label="$t('settings.lectures.lectureTable.facultyColumnLabel')"
            :model-value="lectureData.faculty.id"
            :items="faculties"
            item-value="id"
            item-title="displayName"
            variant="filled"
            density="default"
            @update:model-value="(value) => saveLecture({ facultyId: value })"
          />
        </v-row>
        <v-row>
          <inline-edit
            :label="$t('settings.lectures.lectureTable.commentColumnLabel')"
            :model-value="lectureData.comment"
            variant="filled"
            density="default"
            @update:model-value="(value) => saveLecture({ comment: { value } })"
          />
        </v-row>
        <v-row>
          <inline-combobox
            :label="$t('settings.lectures.lectureTable.aliasesColumnLabel')"
            :model-value="lectureData.aliases"
            variant="filled"
            density="default"
            @update:model-value="saveAliases"
          />
        </v-row>
      </v-container>
    </v-expansion-panel-text>
  </v-expansion-panel>
</template>

<script setup lang="ts">
import {
  mdiCheckboxMarkedCircleOutline,
  mdiChevronDown,
  mdiCloseCircleOutline,
  mdiDelete,
} from "@mdi/js";
import { useMutation } from "@vue/apollo-composable";
import { useI18n } from "vue-i18n";
import InlineCombobox from "@/components/core/inlineCombobox.vue";
import InlineEdit from "@/components/core/inlineEdit.vue";
import InlineSelect from "@/components/core/inlineSelect.vue";
import { useCatchError } from "@/utils/ResultWrapper";
import { graphql } from "@/model/generated";
import {
  Permission,
  type Lecture,
  type LectureUpdateInput,
} from "@/model/generated/graphql";
import type { DeepPick } from "@/utils/DeepPick";
import { useToasts } from "@/stores/toasts";
import { useDialog } from "@/stores/dialog";
import { useAuth } from "@/stores/auth";

const emit = defineEmits(["update:lectureData", "delete:lecture"]);
const props = defineProps({
  lectureData: {
    type: Object as () => DeepPick<
      Lecture,
      "aliases" | "comment" | "displayName" | "id" | "validated" | "faculty.id"
    >,
    required: true,
  },
  faculties: {
    type: Object as () => { id: string; displayName: string }[],
    required: true,
  },
  mobile: {
    type: Boolean,
    required: false,
  },
});
const $toast = useToasts();
const $dialog = useDialog();
const { hasPermission } = useAuth();
const { t } = useI18n();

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
  `),
);

onDoneMutateLecture((result) => {
  useCatchError(result, (data) => {
    const resultData = data.updateLecture;

    if (resultData.__typename === "Lecture") {
      emit("update:lectureData", resultData);
      $toast.success(
        t("settings.lectures.lectureUpdateToastMessage", {
          lectureName: resultData.displayName,
        }),
      );
    } else {
      $toast.error(resultData.errorCode + " - " + resultData.msg);
    }
  });
});

const saveLecture = (updatedData: Partial<LectureUpdateInput>) => {
  mutateLecture({
    lectureId: props.lectureData.id,
    lectureData: {
      ...updatedData,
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
  `),
);

onDoneMutateAliases((result) => {
  useCatchError(result, (data) => {
    const resultData = data.updateLectureAliases;

    if (resultData.__typename === "Lecture") {
      emit("update:lectureData", resultData);
      $toast.success(
        t("settings.lectures.lectureUpdateToastMessage", {
          lectureName: resultData.displayName,
        }),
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

const { mutate: mutateValidateLecture } = useMutation(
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
  `),
);
const validateConfirmLecture = () => {
  const validateLecture = async () => {
    const result = await mutateValidateLecture({
      lectureId: props.lectureData.id,
    });
    useCatchError(result, (data) => {
      const resultData = data.validateLecture;

      if (resultData.__typename === "Lecture") {
        emit("update:lectureData", { ...props.lectureData, validated: true });
        $toast.success(
          t("settings.lectures.lectureValidatedToastMessage", {
            lectureName: resultData.displayName,
          }),
        );
      } else {
        $toast.error(resultData.errorCode + " - " + resultData.msg);
      }
    });
  };
  $dialog.show({
    message: t("settings.lectures.validateLectureDialog.message", {
      lectureName: props.lectureData.displayName,
    }),
    abortLabel: t("settings.lectures.validateLectureDialog.abort"),
    confirmLabel: t("settings.lectures.validateLectureDialog.confirm"),
    callbackFn: validateLecture,
  });
};

const { mutate: mutateDeleteLecture } = useMutation(
  graphql(`
    mutation deleteLecture($lectureId: LectureId!) {
      deleteLecture(lectureId: $lectureId) {
        __typename
        ... on Lecture {
          id
          displayName
        }
        ... on Error {
          msg
          errorCode
        }
      }
    }
  `),
);
const deleteConfirmLecture = () => {
  const deleteLecture = async () => {
    const result = await mutateDeleteLecture({
      lectureId: props.lectureData.id,
    });
    useCatchError(result, (data) => {
      const resultData = data.deleteLecture;

      if (resultData.__typename === "Lecture") {
        emit("delete:lecture", resultData.id);
        $toast.success(
          t("settings.lectures.lectureDeletedToastMessage", {
            lectureName: resultData.displayName,
          }),
        );
      } else {
        $toast.error(`${resultData.errorCode} - ${resultData.msg}`);
      }
    });
  };
  $dialog.show({
    message: t("settings.lectures.deleteLectureDialog.message", {
      lectureName: props.lectureData.displayName,
    }),
    abortLabel: t("settings.lectures.deleteLectureDialog.abort"),
    confirmLabel: t("settings.lectures.deleteLectureDialog.confirm"),
    callbackFn: deleteLecture,
  });
};
</script>
