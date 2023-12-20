<template>
  <tr v-if="!mobile" :key="examinerData.id">
    <td>
      <v-switch
        :model-value="examinerData.validated"
        variant="text"
        density="compact"
        hide-details
        :disabled="
          examinerData.validated || !hasPermission(Permission.ValidateData)
        "
        @update:model-value="
          (event) => {
            if (event) {
              validateConfirmExaminer();
            }
          }
        "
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
        @update:model-value="(value) => saveExaminer({ prename: { value } })"
      />
    </td>
    <td>
      <inline-edit
        :model-value="examinerData.institute"
        @update:model-value="(value) => saveExaminer({ institute: { value } })"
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
      {{ examinerData.displayName }}
      <span v-if="examinerData.institute">
        &centerdot; {{ examinerData.institute }}
      </span>
      <template #actions="{ expanded }">
        <v-btn
          variant="text"
          :icon="
            examinerData.validated
              ? mdiCheckboxMarkedCircleOutline
              : mdiCloseCircleOutline
          "
          :disabled="examinerData.validated"
          @click="
            () => {
              if (
                !examinerData.validated &&
                hasPermission(Permission.ValidateData)
              ) {
                validateConfirmExaminer();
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
            :label="$t('settings.examiners.examinerTable.lastNameColumnLabel')"
            :model-value="examinerData.name"
            item-value="id"
            item-title="displayName"
            variant="filled"
            density="default"
            @update:model-value="saveExaminer({ name: $event })"
          />
        </v-row>
        <v-row>
          <inline-edit
            :label="$t('settings.examiners.examinerTable.firstNameColumnLabel')"
            :model-value="examinerData.prename"
            variant="filled"
            density="default"
            @update:model-value="saveExaminer({ prename: { value: $event } })"
          />
        </v-row>
        <v-row>
          <inline-edit
            :label="$t('settings.examiners.examinerTable.instituteColumnLabel')"
            :model-value="examinerData.institute"
            variant="filled"
            density="default"
            @update:model-value="saveExaminer({ institute: { value: $event } })"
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
import InlineEdit from "@/components/core/inlineEdit.vue";
import { useCatchError } from "@/utils/ResultWrapper";
import { graphql } from "@/model/generated";
import {
  Permission,
  type Examiner,
  type ExaminerUpdateInput,
} from "@/model/generated/graphql";
import type { DeepPick } from "@/utils/DeepPick";
import { useToasts } from "@/stores/toasts";
import { useDialog } from "@/stores/dialog";
import { useAuth } from "@/stores/auth";

const emit = defineEmits(["update:examinerData", "delete:examiner"]);
const props = defineProps({
  examinerData: {
    type: Object as () => DeepPick<
      Examiner,
      "id" | "validated" | "displayName" | "name" | "prename" | "institute"
    >,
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
  `),
);

onDoneMutateExaminer((result) => {
  useCatchError(result, (data) => {
    const resultData = data.updateExaminer;

    if (resultData.__typename === "Examiner") {
      emit("update:examinerData", resultData);
      $toast.success(
        t("settings.examiners.examinerUpdateToastMessage", {
          examinerName: resultData.displayName,
        }),
      );
    } else {
      $toast.error(resultData.errorCode + " - " + resultData.msg);
    }
  });
});

const saveExaminer = (updatedData: Partial<ExaminerUpdateInput>) => {
  mutateExaminer({
    examinerId: props.examinerData.id,
    examinerData: {
      ...updatedData,
    },
  });
};

const { mutate: mutateValidateExaminer } = useMutation(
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
  `),
);
const validateConfirmExaminer = async () => {
  const validateExaminer = async () => {
    const result = await mutateValidateExaminer({
      examinerId: props.examinerData.id,
    });
    useCatchError(result, (data) => {
      const resultData = data.validateExaminer;

      if (resultData.__typename === "Examiner") {
        emit("update:examinerData", { ...props.examinerData, validated: true });
        $toast.success(
          t("settings.examiners.examinerValidatedToastMessage", {
            examinerName: resultData.displayName,
          }),
        );
      } else {
        $toast.error(resultData.errorCode + " - " + resultData.msg);
      }
    });
  };
  $dialog.show({
    message: t("settings.examiners.validateExaminerDialog.message", {
      examinerName: props.examinerData.displayName,
    }),
    abortLabel: t("settings.examiners.validateExaminerDialog.abort"),
    confirmLabel: t("settings.examiners.validateExaminerDialog.confirm"),
    callbackFn: validateExaminer,
  });
};

const { mutate: mutateDeleteExaminer } = useMutation(
  graphql(`
    mutation deleteExaminer($examinerId: ExaminerId!) {
      deleteExaminer(examinerId: $examinerId) {
        __typename
        ... on Examiner {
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
  const deleteExaminer = async () => {
    const result = await mutateDeleteExaminer({
      examinerId: props.examinerData.id,
    });
    useCatchError(result, (data) => {
      const resultData = data.deleteExaminer;

      if (resultData.__typename === "Examiner") {
        emit("delete:examiner", resultData.id);
        $toast.success(
          t("settings.examiners.examinerDeletedToastMessage", {
            examinerName: resultData.displayName,
          }),
        );
      } else {
        $toast.error(`${resultData.errorCode} - ${resultData.msg}`);
      }
    });
  };
  $dialog.show({
    message: t("settings.examiners.deleteExaminerDialog.message", {
      examinerName: props.examinerData.displayName,
    }),
    abortLabel: t("settings.examiners.deleteExaminerDialog.abort"),
    confirmLabel: t("settings.examiners.deleteExaminerDialog.confirm"),
    callbackFn: deleteExaminer,
  });
};
</script>
