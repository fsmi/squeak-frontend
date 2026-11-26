<template>
  <div>
    <v-tooltip
      activator="parent"
      :text="tooltip"
      location="end"
      :disabled="!tooltip"
    />
    <v-autocomplete
      ref="autocomplete"
      v-model="model"
      v-model:search="search"
      :label="label ?? $t('form.examiners')"
      :items="examiners"
      item-title="displayName"
      item-value="id"
      :filter-keys="[
        'raw.name',
        'raw.prename',
        'raw.displayName',
        'value.name',
        'value.prename',
        'value.displayName',
      ]"
      :multiple="!single"
      :chips="!single"
      :closable-chips="!single"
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
        if (Array.isArray($event)) {
          emit(
            'update:examiners',
            $event.map<Examiner>(
              (id) => examinerById[id],
            ) as ExaminerSelectionEvent,
          );
        } else {
          emit(
            'update:examiners',
            examinerById[$event] as ExaminerSelectionEvent,
          );
        }
      "
    >
      <template #chip="{ props: chipProps, item }">
        <v-chip
          v-bind="chipProps"
          :color="
            getColorForTag({
              type: item.raw.validated
                ? SearchOptionType.Examiner
                : SearchOptionType.ExaminerUnvalidated,
            })
          "
          style="min-width: max-content"
        >
          <v-icon
            :icon="
              getIconForTag({
                type: item.raw.validated
                  ? SearchOptionType.Examiner
                  : SearchOptionType.ExaminerUnvalidated,
              })
            "
          />
          {{ item.raw.name }}
        </v-chip>
      </template>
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
                <inlineEdit
                  v-model="unvalidated.prename"
                  :label="$t('form.createUnvalidatedExaminer.prename')"
                  :rules="[(value: string) => !!value]"
                  variant="outlined"
                  :autofocus="autofocus === true"
                  @update:editted-value="unvalidated.prename = $event"
                />
              </v-col>
              <v-col>
                <inlineEdit
                  v-model="unvalidated.name"
                  :label="$t('form.createUnvalidatedExaminer.name')"
                  :rules="[(value: string) => !!value]"
                  variant="outlined"
                  @update:editted-value="unvalidated.name = $event"
                />
                <!-- @update:model-value="unvalidated.name = $event" -->
              </v-col>
              <v-col>
                <inlineEdit
                  v-model="unvalidated.institute"
                  :label="$t('form.createUnvalidatedExaminer.institute')"
                  :rules="[(value: string) => !!value]"
                  variant="outlined"
                  @update:editted-value="unvalidated.institute = $event"
                />
              </v-col>
            </v-form>
          </v-list-item>
          <v-list-item>
            <v-btn
              variant="flat"
              color="primary"
              :text="$t('form.createUnvalidatedExaminer.create')"
              :disabled="!valid"
              @click="
                useExaminers()
                  .create({
                    data: unvalidated as CreateExaminer['data'],
                    validated: false,
                  })
                  .then(async ({ result }) => {
                    const examiner = await result;
                    unvalidated.institute = undefined;
                    unvalidated.name = undefined;
                    unvalidated.prename = undefined;
                    search = undefined;
                    autocompleteRef?.focus();
                    if (Array.isArray(model)) {
                      model.push(examiner.id);
                    } else {
                      model = examiner.id;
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
      | ({ id: Examiner['id'] } | Examiner['id'])[]
      | ({ id: Examiner['id'] } | Examiner['id'])
  "
>
import {
  getColorForTag,
  getIconForTag,
  SearchOptionType,
} from "@/services/tagService";
import { mdiPencil, mdiPlus } from "@mdi/js";
import { Permission, type Examiner } from "@/model/generated/graphql";
import { useExaminers, type CreateExaminer } from "@/stores/examiners";
import { ref, useTemplateRef } from "vue";
import inlineEdit from "@/components/core/inlineEdit.vue";
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useAuth } from "@/stores/auth";
import { newUniqueArrayWith } from "@/utils/AddArrayUniq";

type ExaminerSelectionEvent = T extends Array<unknown> ? Examiner[] : Examiner;

const $auth = useAuth();
const model = defineModel<Examiner["id"][] | Examiner["id"] | undefined>();
const search = ref();
const autocompleteRef = useTemplateRef("autocomplete");
const props = defineProps<{
  modelValue?: T;
  tooltip?: string;
  label?: string;
  createUnvalidated?: boolean;
  variant?: "outlined" | "filled" | "solo" | "plain";
  autofocus?: boolean;
}>();
const emit = defineEmits<{
  (e: "update:examiners", selection: ExaminerSelectionEvent | undefined): void;
}>();

if (props.modelValue && model.value !== undefined) {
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

const { data: examiners, byId: examinerById } = storeToRefs(useExaminers());

const single = computed(() => !Array.isArray(model.value));

const unvalidated = ref<Partial<CreateExaminer["data"]>>({});
const valid = ref(false);
const showNewForm = ref(false);
</script>
