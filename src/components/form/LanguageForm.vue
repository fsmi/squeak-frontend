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
      multiple
      chips
      :items="
        Object.entries(Language).map(([lang, { icon, translation }]) => ({
          lang,
          icon,
          translation,
        }))
      "
      v-bind="$attrs"
      @update:model-value="
        emit('update:lang', $event as LanguageKeys[]);
        emit(
          'update:lang-code-only',
          toAPILanguageCodes($event as LanguageKeys[]),
        );
      "
    >
      <template #item="{ item, props: _props }">
        <v-list-item
          v-bind="_props"
          :title="`${item.raw.icon} ${item.raw.translation}`"
        />
      </template>
      <template #chip="{ item }">
        <v-chip :text="item.raw.translation">
          <template #prepend>
            {{ item.raw.icon }}
          </template>
        </v-chip>
      </template>
    </v-select>
  </div>
</template>
<script setup lang="ts">
import {
  fromAPILanguageCodes,
  Language,
  toAPILanguageCodes,
  type LanguageCodes,
  type LanguageKeys,
} from "@/utils/Locale";
import { ref } from "vue";

const props = defineProps<{
  languages?: LanguageKeys[];
  langcodes?: LanguageCodes[];
  label?: string;
  tooltip?: string;
  hideDetails?: boolean | "auto";
}>();

const model = ref<LanguageKeys[]>(
  props.languages ?? fromAPILanguageCodes(props.langcodes!),
);
const emit = defineEmits<{
  (e: "update:lang", v: LanguageKeys[]): void;
  (e: "update:lang-code-only", v: LanguageCodes[]): void;
}>();
</script>
