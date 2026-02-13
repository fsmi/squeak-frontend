<template>
  <v-dialog max-width="800">
    <template #activator="{ props: _props }">
      <slot name="activator" :props="_props" />
    </template>
    <template #default="{ isActive }">
      <v-card :title="$t('lectureAdministration.createLectureTitle')">
        <v-card-text>
          <v-form>
            <v-container>
              <v-row>
                <v-col cols="12">
                  <TextForm
                    :text="model.displayName"
                    :label="$t(`lectureAdministration.displayName.label`)"
                    :tooltip="$t(`lectureAdministration.displayName.tooltip`)"
                    variant="outlined"
                    @update:model-value="model.displayName = $event"
                  />
                </v-col>
                <v-col cols="12">
                  <ComboboxForm
                    v-model="model.aliases"
                    :label="$t(`lectureAdministration.aliases.label`)"
                    :tooltip="$t(`lectureAdministration.aliases.tooltip`)"
                  />
                </v-col>
                <v-col cols="12">
                  <CommentForm
                    :comment="model.comment"
                    :label="$t(`lectureAdministration.comment.label`)"
                    :tooltip="$t(`lectureAdministration.comment.tooltip`)"
                    @update:model-value="model.comment = $event"
                  />
                </v-col>
                <v-col cols="12">
                  <FacultySelection
                    v-model="model.faculty"
                    :label="$t(`lectureAdministration.faculty.label`)"
                    :tooltip="$t(`lectureAdministration.faculty.tooltip`)"
                    variant="outlined"
                  />
                </v-col>
                <v-col cols="12">
                  <CheckboxForm
                    v-model="model.validated"
                    :label="$t(`lectureAdministration.validated.label`)"
                    :tooltip="$t(`lectureAdministration.validated.tooltip`)"
                  />
                </v-col>
              </v-row>
            </v-container>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-btn
            :text="$t('lectureAdministration.createLectureButton')"
            :disabled="
              model.faculty === undefined &&
              ((!model.validated && $auth[Permission.CreateUnvalidatedData]) ||
                (model.validated && $auth[Permission.CreateData]))
            "
            @click="
              async () => {
                $lectures.create({
                  data: {
                    comment: model.comment,
                    facultyId: model.faculty!!,
                    name: model.displayName,
                  },
                  validated: model.validated,
                });
                isActive.value = false;
              }
            "
          />
        </v-card-actions>
      </v-card>
    </template>
  </v-dialog>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { useLectures, type LecturePart } from "@/stores/lectures";
import CommentForm from "@/components/form/CommentForm.vue";
import TextForm from "../form/TextForm.vue";
import ComboboxForm from "../form/ComboboxForm.vue";
import CheckboxForm from "../form/CheckboxForm.vue";
import FacultySelection from "../form/FacultySelection.vue";
import { Permission } from "@/model/generated/graphql";
import { useAuth } from "@/stores/auth";

const $auth = useAuth();
const props = defineProps<Partial<LecturePart>>();
const model = ref({
  displayName: props.displayName ?? "",
  faculty: props.faculty?.id,
  comment: props.comment ?? "",
  aliases: props.aliases ?? [],
  validated: props.validated ?? false,
});

const $lectures = useLectures();
</script>
