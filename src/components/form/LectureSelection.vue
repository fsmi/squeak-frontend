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
      :items="lectures"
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
      :return-object="returnObject"
      @update:model-value="
        {
          emit('update', $event as unknown as T);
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
                v-model="unvalidated.name"
                :label="$t('form.createUnvalidatedLecture.name')"
                :rules="[(value: string) => !!value]"
                variant="outlined"
              />
            </v-col>
            <v-col>
              <FacultySelection
                v-model="unvalidated.facultyId"
                :label="$t('form.createUnvalidatedLecture.faculty')"
                :rules="[(value: string) => !!value]"
                variant="outlined"
                density="compact"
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
<script
  setup
  lang="ts"
  generic="
    T extends
      | (LecturePart['id'] | { id: LecturePart['id'] })[]
      | ({ id: LecturePart['id'] } | LecturePart['id'])
  "
>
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
import { storeToRefs } from "pinia";

const model = defineModel<T | undefined>({
  required: true,
});
defineProps<{
  tooltip?: string;
  label?: string;
  single?: boolean;
  returnObject?: boolean;
  chips?: boolean;
  createUnvalidated?: boolean;
}>();
const emit = defineEmits<{
  (e: "update", id: T | undefined): void;
}>();

const unvalidated = ref<Partial<CreateLecture["data"]>>({});
const valid = ref(false);

const lectures = storeToRefs(useLectures()).data;
</script>
