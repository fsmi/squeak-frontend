<template>
  <div>
    <v-tooltip
      v-if="tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-autocomplete
      ref="autocomplete"
      v-model="model"
      v-model:search="search"
      :label="label ?? $t('form.lectures')"
      :items="lectures"
      item-title="displayName"
      item-value="id"
      :filter-keys="[
        'raw.name',
        'raw.displayName',
        'raw.aliases',
        'value.name',
        'value.displayName',
        'value.aliases',
      ]"
      :multiple="!single"
      :chips="!single"
      closable-chips
      :variant="variant"
      :prepend-inner-icon="model ? mdiPencil : mdiPlus"
      v-bind="$attrs"
      @keyup.enter="
        () => {
          const value = (autocompleteRef?.filteredItems ?? [])[0];
          if (value !== undefined) {
            if (Array.isArray(model)) {
              model = newUniqueArrayWith(model, value.raw.id);
            } else {
              model = value.raw.id;
            }
            search = undefined;
          }
        }
      "
      @update:menu="() => (showNewForm = false)"
      @update:model-value="
        {
          if (Array.isArray($event)) {
            emit(
              'update:lectures',
              $event.map<LecturePart>(
                (id) => lectureById[id],
              ) as LectureSelectionEvent,
            );
          } else {
            emit(
              'update:lectures',
              lectureById[$event] as LectureSelectionEvent,
            );
          }
        }
      "
    >
      <template v-if="!single" #chip="{ props: chipProps, item }">
        <v-chip
          v-if="item.raw.displayName"
          v-bind="chipProps"
          :color="
            getColorForTag({
              type: item.raw.validated
                ? SearchOptionType.Lecture
                : SearchOptionType.LectureUnvalidated,
            })
          "
          style="min-width: max-content"
        >
          <v-icon
            :icon="
              getIconForTag({
                type: item.raw.validated
                  ? SearchOptionType.Lecture
                  : SearchOptionType.LectureUnvalidated,
              })
            "
          />
          {{
            item.raw.displayName.length > maxLectureChipLength
              ? item.raw.displayName.substring(0, maxLectureChipLength - 3) +
                "&#8230;"
              : item.raw.displayName
          }}
        </v-chip>
      </template>
      <template #item="{ item, props: _props }">
        <v-list-item v-bind="_props" :title="item.raw.displayName">
          <v-list-item-subtitle v-if="item.raw.aliases.length > 0">
            <v-chip-group>
              <v-chip
                v-for="alias in item.raw.aliases"
                :key="alias"
                size="small"
                density="compact"
                :text="alias"
              />
            </v-chip-group>
          </v-list-item-subtitle>
        </v-list-item>
      </template>
      <!-- needed as hide-no-data also hides the menu header -->
      <template #no-data>
        <v-list-item :title="$t('form.noDataAvailable')" />
      </template>
      <template
        v-if="createUnvalidated && $auth[Permission.CreateUnvalidatedData]"
        #menu-footer
      >
        <v-btn
          v-if="!showNewForm"
          :text="$t('form.createUnvalidatedButton')"
          variant="flat"
          color="primary"
          :prepend-icon="mdiPlus"
          class="w-100 pa-2"
          @click="showNewForm = true"
        />
        <v-list v-if="showNewForm">
          <v-list-item>
            <v-form v-model="valid" @submit.prevent>
              <v-col>
                <InlineEdit
                  v-model="unvalidated.name"
                  :label="$t('form.createUnvalidatedLecture.name')"
                  :rules="[(value: string) => !!value]"
                  variant="outlined"
                  :autofocus="autofocus === true"
                  @update:editted-value="unvalidated.name = $event"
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
              variant="flat"
              color="primary"
              :text="$t('form.createUnvalidatedLecture.create')"
              :disabled="!valid"
              @click="
                useLectures()
                  .create({
                    data: unvalidated as CreateLecture['data'],
                    validated: false,
                  })
                  .then(async ({ result }) => {
                    const lecture = await result;
                    unvalidated.facultyId = undefined;
                    unvalidated.name = undefined;
                    search = undefined;
                    autocompleteRef?.focus();
                    if (Array.isArray(model)) {
                      model.push(lecture.id);
                    } else {
                      model = lecture.id;
                    }
                  })
              "
            />
          </v-list-item>
        </v-list>
      </template>
    </v-autocomplete>
  </div>
</template>
<script
  setup
  lang="ts"
  generic="
    T extends
      | ({ id: LecturePart['id'] } | LecturePart['id'])[]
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
import { ref, useTemplateRef } from "vue";
import FacultySelection from "./FacultySelection.vue";
import InlineEdit from "../core/inlineEdit.vue";
import { storeToRefs } from "pinia";
import { computed } from "vue";
import { Permission } from "@/model/generated/graphql";
import { useAuth } from "@/stores/auth";
import { maxLectureChipLength } from "@/config/constants.js";
import { newUniqueArrayWith } from "@/utils/AddArrayUniq.js";

type LectureSelectionEvent =
  T extends Array<unknown> ? LecturePart[] : LecturePart;

const $auth = useAuth();
const model = defineModel<
  LecturePart["id"][] | LecturePart["id"] | undefined
>();
const search = ref();
const autocompleteRef = useTemplateRef("autocomplete");
const props = defineProps<{
  modelValue?: T;
  tooltip?: string;
  label?: string;
  returnObject?: boolean;
  chips?: boolean;
  createUnvalidated?: boolean;
  variant?: "outlined" | "filled" | "solo" | "plain";
  autofocus?: boolean;
}>();
const emit = defineEmits<{
  (e: "update:lectures", selection: LectureSelectionEvent | undefined): void;
}>();

if (props.modelValue) {
  if (Array.isArray(props.modelValue)) {
    model.value = props.modelValue.map((id) =>
      typeof id === "object" ? id.id : id,
    );
  } else if (typeof props.modelValue === "object") {
    model.value = props.modelValue.id;
  } else {
    model.value = props.modelValue;
  }
}

const single = computed(() => !Array.isArray(model.value));

const unvalidated = ref<Partial<CreateLecture["data"]>>({});
const valid = ref(false);
const showNewForm = ref(false);

const { data: lectures, byId: lectureById } = storeToRefs(useLectures());
</script>
