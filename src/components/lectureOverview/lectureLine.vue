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
import { useI18n } from "vue-i18n";
import InlineCombobox from "@/components/core/inlineCombobox.vue";
import InlineEdit from "@/components/core/inlineEdit.vue";
import InlineSelect from "@/components/core/inlineSelect.vue";
import {
  Permission,
  type Lecture,
  type LectureUpdateInput,
} from "@/model/generated/graphql";
import type { DeepPick } from "@/utils/DeepPick";
import { useDialog } from "@/stores/dialog";
import { useAuth } from "@/stores/auth";
import { useLectures } from "@/stores/lectures";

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
const $dialog = useDialog();
const $lectures = useLectures();
const { hasPermission } = useAuth();
const { t } = useI18n();

const saveLecture = (updatedData: Partial<LectureUpdateInput>) => {
  $lectures.update(
    props.lectureData.id,
    updatedData,
  );
};

const saveAliases = (aliases: string[]) => {
  $lectures.aliases(
    props.lectureData.id,
    aliases,
  );
};

const validateConfirmLecture = () => {
  $dialog.show({
    message: t("settings.lectures.validateLectureDialog.message", {
      lectureName: props.lectureData.displayName,
    }),
    abortLabel: t("settings.lectures.validateLectureDialog.abort"),
    confirmLabel: t("settings.lectures.validateLectureDialog.confirm"),
    callbackFn: () => $lectures.validate(props.lectureData.id),
  });
};

const deleteConfirmLecture = () => {
  $dialog.show({
    message: t("settings.lectures.deleteLectureDialog.message", {
      lectureName: props.lectureData.displayName,
    }),
    abortLabel: t("settings.lectures.deleteLectureDialog.abort"),
    confirmLabel: t("settings.lectures.deleteLectureDialog.confirm"),
    callbackFn: () => $lectures.delete(props.lectureData.id),
  });
};
</script>
