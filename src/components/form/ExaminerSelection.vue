<template>
  <div>
    <v-tooltip
      activator="parent"
      :text="tooltip"
      location="end"
      :disabled="!tooltip"
    />
    <v-autocomplete
      v-model="model"
      :label="label ?? $t('form.examiners')"
      :items="useExaminers().data"
      item-title="name"
      item-value="id"
      :filter-keys="['raw.name', 'raw.aliases', 'value.name', 'value.aliases']"
      :multiple="!single"
      :chips="!single"
      :closable-chips="!single"
      variant="plain"
      :prepend-inner-icon="model ? mdiPencil : mdiPlus"
      v-bind="$attrs"
      @update:model-value="
        if (Array.isArray($event)) {
          emit('update:model-value', $event);
        } else {
          emit('update:single', $event);
        }
      "
    >
      <template #chip="{ props: chipProps, item }">
        <v-chip
          v-bind="chipProps"
          :color="getColorForTag({ type: SearchOptionType.Examiner })"
          style="min-width: max-content"
        >
          <v-icon :icon="getIconForTag({ type: SearchOptionType.Examiner })" />
          {{ item.raw.name }}
        </v-chip>
      </template>
      <template v-if="createUnvalidated" #no-data>
        <v-list-item>
          <v-form v-model="valid" @submit.prevent>
            <v-col>
              <inlineEdit
                :label="$t('form.createUnvalidatedExaminer.prename')"
                :model-value="unvalidated.prename"
                :rules="[(value: string) => !!value]"
                variant="outlined"
                @update:model-value="unvalidated.prename = $event"
              />
            </v-col>
            <v-col>
              <inlineEdit
                :label="$t('form.createUnvalidatedExaminer.name')"
                :model-value="unvalidated.name"
                :rules="[(value: string) => !!value]"
                variant="outlined"
                @update:model-value="unvalidated.name = $event"
              />
            </v-col>
            <v-col>
              <inlineEdit
                :label="$t('form.createUnvalidatedExaminer.institute')"
                :model-value="unvalidated.institute"
                :rules="[(value: string) => !!value]"
                variant="outlined"
                @update:model-value="unvalidated.institute = $event"
              />
            </v-col>
          </v-form>
        </v-list-item>
        <v-list-item>
          <v-btn
            :text="$t('form.createUnvalidatedExaminer.create')"
            :disabled="!valid"
            @click="
              useExaminers().create({
                data: unvalidated as CreateExaminer['data'],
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
import type { Examiner } from "@/model/generated/graphql";
import { useExaminers, type CreateExaminer } from "@/stores/examiners";
import { ref } from "vue";
import inlineEdit from "@/components/core/inlineEdit.vue";
const model = defineModel<Examiner["id"][] | Examiner["id"] | undefined>({
  required: true,
});
defineProps<{
  tooltip?: string;
  label?: string;
  single?: boolean;
  createUnvalidated?: boolean;
}>();
const emit = defineEmits<{
  (e: "update:model-value", ids: string[] | undefined): void;
  (e: "update:single", id: string | undefined): void;
}>();

const unvalidated = ref<Partial<CreateExaminer["data"]>>({});
const valid = ref(false);
</script>
