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
import {
  Permission,
  type Examiner,
  type ExaminerUpdateInput,
} from "@/model/generated/graphql";
import type { DeepPick } from "@/utils/DeepPick";
import { useDialog } from "@/stores/dialog";
import { useAuth } from "@/stores/auth";
import { useExaminers } from "@/stores/examiners";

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

const $dialog = useDialog();
const { hasPermission } = useAuth();
const { t } = useI18n();
const $examiners = useExaminers();

const saveExaminer = (updatedData: Partial<ExaminerUpdateInput>) => {
  $examiners.update(
    props.examinerData.id,
      updatedData,
  );
};

const validateConfirmExaminer = async () => {
  $dialog.show({
    message: t("settings.examiners.validateExaminerDialog.message", {
      examinerName: props.examinerData.displayName,
    }),
    abortLabel: t("settings.examiners.validateExaminerDialog.abort"),
    confirmLabel: t("settings.examiners.validateExaminerDialog.confirm"),
    callbackFn: () => $examiners.validate(props.examinerData.id),
  });
};

const deleteConfirmLecture = () => {
  $dialog.show({
    message: t("settings.examiners.deleteExaminerDialog.message", {
      examinerName: props.examinerData.displayName,
    }),
    abortLabel: t("settings.examiners.deleteExaminerDialog.abort"),
    confirmLabel: t("settings.examiners.deleteExaminerDialog.confirm"),
    callbackFn: () => $examiners.delete(props.examinerData.id),
  });
};
</script>
