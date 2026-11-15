<template>
  <v-text-field
    v-model="examinerFilter"
    :label="$t('settings.examiners.filterLabel')"
    clearable
    @click:clear="examinerFilter = ''"
  />
  <v-data-table
    :headers="[
      {
        key: 'displayName',
        value: 'displayName',
        title: $t(`examinerAdministration._headings.displayName`),
      },
      {
        key: 'name',
        title: $t(`examinerAdministration._headings.name`),
      },
      {
        key: 'prename',
        title: $t(`examinerAdministration._headings.prename`),
      },
      {
        key: 'institute',
        title: $t(`examinerAdministration._headings.institute`),
      },
      {
        key: 'validated',
        title: $t(`examinerAdministration._headings.validated`),
        align: 'center',
        sortable: false,
        width: '5%',
      },
    ]"
    :items="filteredExaminers"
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
        <CreateExaminerDialog>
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
        </CreateExaminerDialog>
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
          @click="deleteConfirmExaminer(colProps.item)"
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
    <template #item.validated="{ item, value }">
      <v-checkbox-btn
        :model-value="value"
        variant="text"
        density="compact"
        class="float-right float-md-none"
        style="width: fit-content"
        hide-details
        :disabled="value || !$auth[Permission.ValidateData]"
        @click="validateConfirmExaminer(item)"
      />
    </template>

    <template #expanded-row="{ item, columns }">
      <tr>
        <td :colspan="columns.length">
          <div class="d-flex flex-column">
            <ExaminerDetail
              :examiner="item"
              :disabled="!$auth[Permission.UpdateData]"
            />
            <v-btn
              v-if="$auth[Permission.DeleteData]"
              text="Delete"
              class="d-sm-none dblock mb-2 mx-4"
              variant="flat"
              color="primary"
              @click="deleteConfirmExaminer(item)"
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
import { Permission, type Examiner } from "@/model/generated/graphql";
import { storeToRefs } from "pinia";
import { useI18n } from "vue-i18n";
import { useAuth } from "@/stores/auth";
import { useDialog } from "@/stores/dialog";
import CreateExaminerDialog from "./CreateExaminerDialog.vue";
import ExaminerDetail from "./ExaminerDetail.vue";
import { useExaminers } from "@/stores/examiners";
import Fuse from "fuse.js";

const examinerFilter = ref<string>("");
const $examiners = useExaminers();
const examiners = storeToRefs($examiners).data;
const $t = useI18n().t;
const $auth = useAuth();
const $dialog = useDialog();

const fuzzySearchData = computed(
  () =>
    new Fuse(examiners.value, {
      shouldSort: true,
      isCaseSensitive: false,
      useExtendedSearch: true,
      useTokenSearch: true,
      ignoreDiacritics: true,
      keys: ["displayName"],
    }),
);

const filteredExaminers = computed(() =>
  fuzzySearchData.value
    .search(examinerFilter.value)
    .map((result) => result.item),
);

const validateConfirmExaminer = async (examinerData: Examiner) => {
  $dialog.show({
    message: $t("settings.examiners.validateExaminerDialog.message", {
      examinerName: examinerData.displayName,
    }),
    abortLabel: $t("settings.examiners.validateExaminerDialog.abort"),
    confirmLabel: $t("settings.examiners.validateExaminerDialog.confirm"),
    callbackFn: () => $examiners.validate(examinerData.id),
  });
};

const deleteConfirmExaminer = (examinerData: Examiner) => {
  $dialog.show({
    message: $t("settings.examiners.deleteExaminerDialog.message", {
      lectureName: examinerData.displayName,
    }),
    abortLabel: $t("settings.examiners.deleteExaminerDialog.abort"),
    confirmLabel: $t("settings.examiners.deleteExaminerDialog.confirm"),
    callbackFn: () => $examiners.delete(examinerData.id),
  });
};
</script>
