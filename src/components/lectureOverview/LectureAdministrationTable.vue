<template>
  <v-text-field
    v-model="lectureFilter"
    :label="$t('settings.lectures.filterLabel')"
    clearable
    @click:clear="lectureFilter = ''"
  />
  <v-data-table
    :headers="[
      {
        key: 'displayName',
        title: $t(`settings.lectures.lectureTable.displayNameColumnLabel`),
      },
      {
        key: 'faculty',
        title: $t(`settings.lectures.lectureTable.facultyColumnLabel`),
        width: '10%',
        value: (item: unknown) => (item as LecturePart).faculty.displayName,
      },
      {
        key: 'comment',
        title: $t(`settings.lectures.lectureTable.commentColumnLabel`),
      },
      {
        key: 'validated',
        title: $t(`settings.lectures.lectureTable.verifiedColumnLabel`),
        align: 'center',
        sortable: false,
        width: '5%',
      },
    ]"
    :items="filteredLectures"
    show-expand
    :mobile="null"
    mobile-breakpoint="sm"
  >
    <!-- eslint-disable vue/valid-v-slot -->
    <template
      v-if="
        $auth[Permission.CreateUnvalidatedData] || $auth[Permission.CreateData]
      "
      #header.data-table-expand="{}"
    >
      <div class="d-flex">
        <CreateLectureDialog>
          <template #activator="{ props }">
            <v-btn
              v-if="Permission.CreateData"
              v-bind="props"
              class="mb-1"
              :icon="mdiPlus"
              variant="elevated"
              elevation="2"
            />
          </template>
        </CreateLectureDialog>
      </div>
    </template>
    <!-- eslint-enable vue/valid-v-slot -->
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.data-table-expand="colProps">
      <div class="d-flex">
        <v-btn
          v-if="$auth[Permission.DeleteData]"
          :icon="mdiDelete"
          class="d-none d-sm-block"
          variant="text"
          @click="deleteConfirmLecture(colProps.item)"
        />
        <v-btn
          class="animate"
          variant="flat"
          :icon="mdiChevronDown"
          :class="{ rotate: colProps.isExpanded(colProps.internalItem) }"
          @click="colProps.toggleExpand(colProps.internalItem)"
        />
      </div>
    </template>
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.validated="{ value, item }">
      <v-checkbox-btn
        :model-value="value"
        variant="text"
        density="compact"
        style="width: fit-content"
        class="float-right float-md-none"
        hide-details
        :disabled="value || !$auth[Permission.ValidateData]"
        @click="validateConfirmLecture(item)"
      />
    </template>
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.displayName="{ value, item }">
      <div class="d-flex flex-column">
        <span>{{ value }}</span>
        <v-chip-group v-if="item.aliases.length > 0" class="pa-0" :max="-1">
          <v-chip
            v-for="(entry, index) in item.aliases"
            :key="index"
            :text="entry"
            density="compact"
            size="small"
            color="primary"
          />
        </v-chip-group>
      </div>
    </template>

    <template #expanded-row="{ item, columns }">
      <tr>
        <td :colspan="columns.length">
          <div class="d-flex flex-column">
            <LectureDetail
              :lecture="item"
              :disabled="!$auth[Permission.UpdateData]"
            />
            <v-btn
              v-if="$auth[Permission.DeleteData]"
              text="Delete"
              variant="flat"
              class="d-sm-none dblock mb-2 mx-4"
              color="primary"
              @click="deleteConfirmLecture(item)"
            />
          </div>
        </td>
      </tr>
    </template>
  </v-data-table>
</template>

<script setup lang="ts">
import { mdiChevronDown, mdiDelete, mdiPlus } from "@mdi/js";
import { computed, ref } from "vue";
import { Permission } from "@/model/generated/graphql";
import { storeToRefs } from "pinia";
import { useLectures, type LecturePart } from "@/stores/lectures";
import { useFaculties } from "@/stores/faculties";
import { useI18n } from "vue-i18n";
import { useAuth } from "@/stores/auth";
import { useDialog } from "@/stores/dialog";
import CreateLectureDialog from "./CreateLectureDialog.vue";
import LectureDetail from "./LectureDetail.vue";

const lectureFilter = ref<string>("");
const $lectures = useLectures();
const lectures = storeToRefs($lectures).data;
const faculties = storeToRefs(useFaculties()).data;
const $t = useI18n().t;
const $auth = useAuth();
const $dialog = useDialog();

const filteredLectures = computed(() => {
  return (
    lectures.value.filter((le) =>
      `${le.displayName}, ${le.comment}, ${le.aliases.join(", ")}, ${
        faculties.value.find((fac) => fac.id == le.faculty.id)?.displayName ??
        ""
      }`
        .toLowerCase()
        .includes(lectureFilter.value.toLowerCase()),
    ) || []
  );
});

const { t } = useI18n();

const validateConfirmLecture = (lectureData: LecturePart) => {
  $dialog.show({
    message: t("settings.lectures.validateLectureDialog.message", {
      lectureName: lectureData.displayName,
    }),
    abortLabel: t("settings.lectures.validateLectureDialog.abort"),
    confirmLabel: t("settings.lectures.validateLectureDialog.confirm"),
    callbackFn: () => $lectures.validate(lectureData.id),
  });
};

const deleteConfirmLecture = (lectureData: LecturePart) => {
  $dialog.show({
    message: $t("settings.lectures.deleteLectureDialog.message", {
      lectureName: lectureData.displayName,
    }),
    abortLabel: $t("settings.lectures.deleteLectureDialog.abort"),
    confirmLabel: $t("settings.lectures.deleteLectureDialog.confirm"),
    callbackFn: () => $lectures.delete(lectureData.id),
  });
};
</script>
