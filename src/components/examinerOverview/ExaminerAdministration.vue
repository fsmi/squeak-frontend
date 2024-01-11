<template>
  <v-text-field
    v-model="examinerFilter"
    :label="$t('settings.examiners.filterLabel')"
    clearable
  />
  <Table :items="filteredExaminers">
    <template #header>
      <th>
        {{ $t("settings.examiners.examinerTable.verifiedColumnLabel") }}
      </th>
      <th>
        {{ $t("settings.examiners.examinerTable.displayNameColumnLabel") }}
      </th>
      <th>
        {{ $t("settings.examiners.examinerTable.lastNameColumnLabel") }}
      </th>
      <th>
        {{ $t("settings.examiners.examinerTable.firstNameColumnLabel") }}
      </th>
      <th>
        {{ $t("settings.examiners.examinerTable.instituteColumnLabel") }}
      </th>
      <th>
        <v-btn
          v-if="Permission.CreateData"
          class="mb-1"
          :icon="mdiPlaylistPlus"
          variant="elevated"
          elevation="2"
          @click="() => (isAdding = !isAdding)"
        />
      </th>
    </template>
    <template #items>
      <tr v-if="isAdding">
        <td>
          <v-switch
            v-model="newExaminerData.validated"
            hide-details
            density="compact"
          />
        </td>
        <td />
        <td>
          <v-text-field
            v-model="newExaminerData.data.name"
            hide-details
            density="compact"
          />
        </td>
        <td>
          <v-text-field
            v-model="newExaminerData.data.prename"
            hide-details
            density="compact"
          />
        </td>
        <td>
          <v-text-field
            v-model="newExaminerData.data.institute"
            hide-details
            density="compact"
          />
        </td>
        <td>
          <v-btn
            :icon="mdiContentSave"
            variant="text"
            @click="() => $examiners.create(newExaminerData)"
          />
        </td>
      </tr>
      <ExaminerLine
        v-for="examiner in filteredExaminers"
        :key="examiner.id"
        :examiner-data="examiner"
      />
    </template>
    <template #mobile="{ items }">
      <v-expansion-panels>
        <v-expansion-panel class="mb-4">
          <v-expansion-panel-title>
            {{ $t("settings.examiners.createExaminerLabel") }}
            <template #actions="{ expanded }">
              <v-btn
                :icon="mdiPlus"
                variant="text"
                @click="() => $examiners.create(newExaminerData)"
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
                <v-text-field
                  v-model="newExaminerData.data.name"
                  :label="
                    $t('settings.examiners.examinerTable.lastNameColumnLabel')
                  "
                  item-value="id"
                  item-title="displayName"
                  variant="filled"
                  density="default"
                  hide-details
                />
              </v-row>
              <v-row>
                <v-text-field
                  v-model="newExaminerData.data.prename"
                  :label="
                    $t('settings.examiners.examinerTable.firstNameColumnLabel')
                  "
                  variant="filled"
                  density="default"
                  hide-details
                />
              </v-row>
              <v-row>
                <v-text-field
                  v-model="newExaminerData.data.institute"
                  :label="
                    $t('settings.examiners.examinerTable.instituteColumnLabel')
                  "
                  variant="filled"
                  density="default"
                  hide-details
                />
              </v-row>
              <v-row>
                <v-checkbox
                  v-model="newExaminerData.validated"
                  :label="
                    $t('settings.examiners.examinerTable.verifiedColumnLabel')
                  "
                  hide-details
                />
              </v-row>
            </v-container>
          </v-expansion-panel-text>
        </v-expansion-panel>
        <ExaminerLine
          v-for="examiner in items"
          :key="examiner.id"
          mobile
          :examiner-data="examiner"
        />
      </v-expansion-panels>
    </template>
  </Table>
</template>

<script setup lang="ts">
import {
  mdiChevronDown,
  mdiContentSave,
  mdiPlaylistPlus,
  mdiPlus,
} from "@mdi/js";
import { computed, ref } from "vue";
import ExaminerLine from "@/components/examinerOverview/examinerLine.vue";
import { Permission } from "@/model/generated/graphql";
import { useToasts } from "@/stores/toasts";
import Table from "../table/Table.vue";
import { useExaminers} from "@/stores/examiners";
import { storeToRefs } from "pinia";

const examinerFilter = ref<string>("");
const $examiners = useExaminers();
const examiners = storeToRefs($examiners).data;

const isAdding = ref<boolean>(false);
const defaultExaminerDate = {
  data: {
    institute: "",
    name: "",
    prename: "",
  },
  validated: false,
};
const newExaminerData = ref<{
  data: {
    institute: string;
    name: string;
    prename: string;
  };
  validated: boolean;
}>(JSON.parse(JSON.stringify(defaultExaminerDate)));
const filteredExaminers = computed(
  () =>
    examiners.value.filter((ex) =>
      ex.displayName.toLowerCase().includes(examinerFilter.value.toLowerCase()),
    ) || [],
);
</script>
