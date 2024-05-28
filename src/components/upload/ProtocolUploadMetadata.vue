<template>
  <template v-for="[group, items] in order[type]" :key="group">
    <v-container v-if="items.length > 0">
      {{ group }}
      <hr />
      <v-row>
        <template v-for="key in items" :key="key">
          <component
            :is="components[key]"
            v-if="metadata[key]"
            :metadata="metadata[key]"
            tooltip="description"
            :sizes="{ sm: 3, cols: 12 }"
            :multiple="key === 'course_list' ? true : false"
            :rules="[
              (data: unknown) => {
                if (typeof data !== 'boolean') {
                  return metadata[key].optional || !!data;
                }
                return true;
              },
            ]"
            @update:input="
              inputs.set(key, $event);
              emit('update:model-value', inputs);
            "
          >
            <template #title="{ question }">
              <v-list-item-title>{{ question }}</v-list-item-title>
            </template>
          </component>
        </template>
      </v-row>
    </v-container>
  </template>
  <v-container v-if="missing.length > 0">
    {{ $t("protocolUpload.section.other") }}
    <v-row>
      <template v-for="key in missing" :key="key">
        <OtherMetadataForm
          v-if="metadata[key]"
          :metadata="metadata[key]"
          tooltip="description"
          :sizes="{ sm: 3, cols: 12 }"
          :multiple="key === 'course_list' ? true : false"
        >
          <template #title="{ question }">
            <v-list-item-title>{{ question }}</v-list-item-title>
          </template>
        </OtherMetadataForm>
      </template>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { useMetadata } from "@/stores/metadata";
import { DocumentType, type MetadataInput } from "@/model/generated/graphql";
import type { Component } from "vue";
import { defineAsyncComponent } from "vue";
import type { PerDocument } from "@/utils/DocumentType";
import { storeToRefs } from "pinia";
import { computed } from "vue";
import OtherMetadataForm from "../metadataForm/OtherMetadataForm.vue";
import { ref } from "vue";

// Load all MetadataForm* components into modules
const modules: Record<string, () => Promise<Component>> =
  import.meta.glob<Component>("@/components/metadataForm/MetadataForm*.vue");

/**
 * Map modules to their corresponding key received by the server.
 * Currently^(tm) the server defines the metadata using keys in lower_snake_case.
 * This is a mapping to get the associated components by indexing with the server defined key.
 * To achieve this, the key returned by import.meta.glob (the absolute path) has to be stripped to the key,
 *   and then the key needs to be turned into lower_snake_case from PascalCase.
 *
 * @example '@/components/metadataForm/MetadataFormThisIsTheKeyInPascalCase.vue' is mapped to 'this-is-the-key-in-pascal-case'
 */
const components: Record<string, () => Promise<Component>> = Object.fromEntries(
  Object.entries(modules).map(([key, value]) => {
    const _key = (key.match(/.*\/MetadataForm(.*)\.vue/) ?? [])[1];
    if (_key) {
      return [
        // Perform the casing translation
        _key
          .split(/(?=[A-Z])/)
          .join("_")
          .toLowerCase(),
        defineAsyncComponent(value),
      ];
    }
    return [];
  }),
);
const order: Partial<PerDocument<[string, string[]][]>> = {
  [DocumentType.OralExam]: [
    ["personal", ["degree"]],
    ["course", ["recommendation", "participation", "course_list"]],
    [
      "exam",
      [
        "exam_kind",
        "duration_minutes",
        "examination_style",
        "recommendation_examiner",
        "grade",
        "result_appropriate",
        "assessor",
        "hints_behavior",
      ],
    ],
    ["preparation", ["preparation", "hints_preparation"]],
    ["other", []],
  ],
  [DocumentType.OralReexam]: [
    [
      "other",
      [
        "assessor",
        "degree",
        "exam_kind",
        "duration_minutes",
        "passed",
        "result_appropriate",
        "course_list",
        "arrangements",
        "preparation",
        "hints_preparation",
        "examination_style",
        "materials_preparation",
        "hints_behavior",
      ],
    ],
  ],
};

const implementedKeys: Partial<PerDocument<string[]>> = Object.fromEntries(
  Object.values(DocumentType).map((type) => [
    type,
    order[type]?.flatMap(([, v]) => v),
  ]),
);

// TODO: Convert this to an integration test or something similar.
Object.values(DocumentType).forEach((type) => {
  implementedKeys[type]
    ?.filter((value) => !Object.hasOwn(components, value))
    .forEach((key) => console.warn("Forgot to implement key", key));
});
const props = defineProps<{ type: DocumentType }>();
const emit = defineEmits<{
  (e: "update:model-value", v: Map<string, MetadataInput>): void;
}>();
const type = computed(() => props.type);

const $metadata = storeToRefs(useMetadata());
const metadata = computed(() =>
  Object.fromEntries(
    $metadata.metadatas.value[type.value].map((mdata) => [mdata.key, mdata]),
  ),
);
const missing = computed(() =>
  Object.keys(metadata.value).filter(
    (key) => !implementedKeys[type.value]?.includes(key),
  ),
);

// TODO: Convert this to an integration test or something similar.
missing.value.forEach((key) =>
  console.log(
    `backend has reported new metadata with key ${key} on type ${props.type}`,
  ),
);

const inputs = ref(new Map<string, MetadataInput>());
</script>
