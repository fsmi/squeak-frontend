<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <TextForm
          :text="model.name"
          :label="$t(`examinerAdministration.name.label`)"
          :tooltip="$t(`examinerAdministration.name.tooltip`)"
          hide-details="auto"
          variant="outlined"
          :disabled="disabled"
          @update:model-value="saveExaminer({ name: $event })"
        />
      </v-col>
      <v-col cols="12">
        <TextForm
          :text="model.prename"
          :label="$t(`examinerAdministration.prename.label`)"
          :tooltip="$t(`examinerAdministration.prename.tooltip`)"
          hide-details="auto"
          variant="outlined"
          :disabled="disabled"
          @update:model-value="saveExaminer({ prename: { value: $event } })"
        />
      </v-col>
      <v-col cols="12">
        <TextForm
          :text="model.institute"
          :label="$t(`examinerAdministration.institute.label`)"
          :tooltip="$t(`examinerAdministration.institute.tooltip`)"
          hide-details="auto"
          variant="outlined"
          :disabled="disabled"
          @update:model-value="saveExaminer({ institute: { value: $event } })"
        />
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import TextForm from "../form/TextForm.vue";
import { ref } from "vue";
import {
  type ExaminerUpdateInput,
  type Examiner,
} from "@/model/generated/graphql";
import { useExaminers } from "@/stores/examiners";

const props = defineProps<{ examiner: Examiner; disabled?: boolean }>();
const model = ref({ ...props.examiner });

const $examiners = useExaminers();

const saveExaminer = (updatedData: Partial<ExaminerUpdateInput>) => {
  $examiners.update(props.examiner.id, updatedData);
};
</script>
