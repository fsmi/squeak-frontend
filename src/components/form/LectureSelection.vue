<template>
  <div>
    <v-tooltip
      v-if="tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-autocomplete
      v-model="model"
      :label="label ?? $t('form.lectures')"
      :items="useLectures().data"
      item-title="displayName"
      item-value="id"
      :filter-keys="[
        'raw.name',
        'raw.aliases',
        'value.displayName',
        'value.aliases',
      ]"
      :multiple="!single"
      :chips="!single"
      closable-chips
      variant="plain"
      :prepend-inner-icon="model ? mdiPencil : mdiPlus"
      v-bind="$attrs"
      @update:model-value="
        {
          if (Array.isArray($event)) {
            emit('update', $event);
          } else {
            emit('update:single', $event);
          }
        }
      "
    >
      <template v-if="!single" #chip="{ props: chipProps, item }">
        <v-chip
          v-bind="chipProps"
          :color="getColorForTag({ type: SearchOptionType.Lecture })"
          style="min-width: max-content"
        >
          <v-icon :icon="getIconForTag({ type: SearchOptionType.Lecture })" />
          {{ item.raw.displayName }}
        </v-chip>
      </template>
      <template v-if="createUnvalidated" #no-data>
        <v-list-item>
          <v-form v-model="valid" @submit.prevent>
            <v-col>
              <InlineEdit
                :label="$t('form.createUnvalidatedLecture.name')"
                :model-value="unvalidated.name"
                :rules="[(value: string) => !!value]"
                variant="outlined"
                @update:model-value="unvalidated.name = $event"
              />
            </v-col>
            <v-col>
              <FacultySelection
                :label="$t('form.createUnvalidatedLecture.faculty')"
                :model-value="unvalidated.facultyId"
                :rules="[(value: string) => !!value]"
                variant="outlined"
                density="compact"
                @update:model-value="unvalidated.facultyId = $event"
              />
            </v-col>
          </v-form>
        </v-list-item>
        <v-list-item>
          <v-btn
            :text="$t('form.createUnvalidatedLecture.create')"
            :disabled="!valid"
            @click="
              useLectures().create({
                data: unvalidated as CreateLecture['data'],
                validated: false,
              })
            "
          />
        </v-list-item>
      </template>
    </v-autocomplete>
  </div>
</template>
<script setup lang="ts">
import {
  getColorForTag,
  getIconForTag,
  SearchOptionType,
} from "@/services/tagService";
import { mdiPencil, mdiPlus } from "@mdi/js";
import {
  useLectures,
  type LecturePart,
  type CreateLecture,
} from "@/stores/lectures";
import { ref } from "vue";
import FacultySelection from "./FacultySelection.vue";
import InlineEdit from "../core/inlineEdit.vue";

const model = defineModel<LecturePart["id"][] | LecturePart["id"] | undefined>({
  required: true,
});
defineProps<{
  tooltip?: string;
  label?: string;
  single?: boolean;
  chips?: boolean;
  createUnvalidated?: boolean;
}>();
const emit = defineEmits<{
  (e: "update", ids: string[] | undefined): void;
  (e: "update:single", id: string | undefined): void;
}>();

const unvalidated = ref<Partial<CreateLecture["data"]>>({});
const valid = ref(false);
</script>
