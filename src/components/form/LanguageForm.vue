<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-select
      v-model="model"
      :hide-details="hideDetails"
      :label="label ?? $t(`form.language`)"
      variant="outlined"
      :density="undefined"
      item-value="lang"
      :items="
        Object.entries(Language).map(([lang, { icon, translation }]) => ({
          lang,
          icon,
          translation,
        }))
      "
      v-bind="$attrs"
      @update:model-value="
        emit('update:lang', $event as LanguageKeys);
        emit(
          'update:lang-code-only',
          toAPILanguageCode($event as LanguageKeys),
        );
      "
    >
      <template #item="{ item, props: _props }">
        <v-list-item
          v-bind="_props"
          :title="`${item.raw.icon} ${item.raw.translation}`"
        />
      </template>
      <template #selection="{ item }">
        <template v-if="item.raw.icon !== undefined">
          {{ `${item.raw.icon} ${item.raw.translation}` }}
        </template>
      </template>
    </v-select>
  </div>
</template>
<script setup lang="ts">
import {
  fromAPILanguageCode,
  Language,
  toAPILanguageCode,
  type LanguageCodes,
  type LanguageKeys,
} from "@/utils/Locale";
import { ref } from "vue";

const props = defineProps<{
  language?: LanguageKeys;
  langcode?: LanguageCodes;
  label?: string;
  tooltip?: string;
  hideDetails?: boolean | "auto";
}>();

const model = ref<LanguageKeys>(
  props.language ?? fromAPILanguageCode(props.langcode!),
);
const emit = defineEmits<{
  (e: "update:lang", v: LanguageKeys): void;
  (e: "update:lang-code-only", v: LanguageCodes): void;
}>();
</script>
