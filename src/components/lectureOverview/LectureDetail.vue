<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <TextForm
          :text="model.displayName"
          :label="$t(`lectureAdministration.displayName.label`)"
          :tooltip="$t(`lectureAdministration.displayName.tooltip`)"
          hide-details="auto"
          variant="outlined"
          :disabled="disabled"
          @update:model-value="saveLecture({ name: $event })"
        />
      </v-col>
      <v-col cols="12">
        <ComboboxForm
          v-model="model.aliases"
          :label="$t(`lectureAdministration.aliases.label`)"
          :tooltip="$t(`lectureAdministration.aliases.tooltip`)"
          hide-details="auto"
          :disabled="disabled"
          @update:model-value="saveAliases($event)"
        />
      </v-col>
      <v-col cols="12">
        <CommentForm
          :label="$t(`lectureAdministration.comment.label`)"
          :tooltip="$t(`lectureAdministration.comment.tooltip`)"
          :comment="model.comment"
          hide-details="auto"
          :disabled="disabled"
          @update:model-value="saveLecture({ comment: { value: $event } })"
        />
      </v-col>
      <v-col cols="12">
        <FacultySelection
          v-model="model.faculty.id"
          :label="$t(`lectureAdministration.faculty.label`)"
          :tooltip="$t(`lectureAdministration.faculty.tooltip`)"
          variant="outlined"
          hide-details="auto"
          :disabled="disabled"
          @update:model-value="saveLecture({ facultyId: $event })"
        />
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { useLectures, type LecturePart } from "@/stores/lectures";
import ComboboxForm from "../form/ComboboxForm.vue";
import CommentForm from "../form/CommentForm.vue";
import FacultySelection from "../form/FacultySelection.vue";
import TextForm from "../form/TextForm.vue";
import { ref } from "vue";
import { type LectureUpdateInput } from "@/model/generated/graphql";

const props = defineProps<{ lecture: LecturePart; disabled?: boolean }>();
const model = ref({ ...props.lecture });

const $lectures = useLectures();

const saveLecture = (updatedData: Partial<LectureUpdateInput>) => {
  $lectures.update(model.value.id, updatedData);
};

const saveAliases = (aliases: string[]) => {
  $lectures.aliases(model.value.id, aliases);
};
</script>
