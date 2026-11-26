<template>
  <v-form
    v-for="[group, items] in order[type]"
    :key="group"
    :ref="group"
    :model-value="null"
    @update:model-value="emit('update:section-is-valid', group, $event)"
    @submit.prevent
  >
    <v-stepper-window-item v-if="items.length > 0" eager :value="group">
      <template v-for="key in items" :key="key">
        <component
          :is="components[key]"
          v-if="metadata[key]"
          class="mt-2"
          :metadata="metadata[key]"
          tooltip="description"
          :sizes="{ sm: 12, cols: 12 }"
          :multiple="key === 'course_list'"
          density="default"
          :data="data[key]"
          edit
          :rules="[
            (data: unknown) => {
              if (typeof data !== 'boolean') {
                if (metadata[key].optional) {
                  return true;
                }
                if (Array.isArray(data)) {
                  return data.length > 0;
                } else {
                  return data !== undefined && data !== null;
                }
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
            <div class="mb-2">
              <p>
                {{
                  question + `${metadata[key].optional ? "" : " (&#x22C6;)"}`
                }}
              </p>
            </div>
          </template>
        </component>
      </template>
    </v-stepper-window-item>
  </v-form>
  <v-form
    v-if="missing.length > 0"
    ref="other"
    @update:model-value="
      emit('update:section-is-valid', 'other', $event ?? true)
    "
    @submit.prevent
  >
    <v-stepper-window-item value="other">
      <template v-for="key in missing" :key="key">
        <OtherMetadataForm
          v-if="metadata[key]"
          :metadata="metadata[key]"
          tooltip="description"
          :sizes="{ cols: 12 }"
          :multiple="key === 'course_list'"
        >
          <template #title="{ question }">
            <v-list-item-title>{{ question }}</v-list-item-title>
          </template>
        </OtherMetadataForm>
      </template>
    </v-stepper-window-item>
  </v-form>
</template>
<script setup lang="ts">
import { useMetadata } from "@/stores/metadata";
import { DocumentType, type MetadataInput } from "@/model/generated/graphql";
import type { Component } from "vue";
import { defineAsyncComponent } from "vue";
import type { PerDocument } from "@/utils/DocumentType";
import { computed } from "vue";
import OtherMetadataForm from "../metadataForm/OtherMetadataForm.vue";
import { ref } from "vue";
import { metadataGroupedOrder } from "@/config/constants";
import type { VForm } from "vuetify/lib/components";
import { getCurrentInstance } from "vue";
import { watch } from "vue";
import {
  isValidMetadata,
  metadataToInput,
  type Metadata,
  type WithValue,
} from "@/utils/MetadataOperation.js";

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
const order = metadataGroupedOrder;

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
const { data = {}, ...props } = withDefaults(
  defineProps<{
    type: DocumentType;
    data?: { [key: string]: { [key: string]: unknown } };
    // We use this listener acceptor as prop to give the parent component the option to validate a specific stepper item form.
    manualValidityListener?: (validChecker: (group: string) => void) => void;
  }>(),
  {
    manualValidityListener: () => undefined,
  },
);
const emit = defineEmits<{
  (e: "update:model-value", v: Map<string, MetadataInput>): void;
  (e: "update:show-missing-section", show: boolean): void;
  (e: "update:section-is-valid", group: string, valid: boolean | null): void;
}>();
const type = computed(() => props.type);
const instance = getCurrentInstance();

const formRefs = computed(() =>
  (order[props.type] ?? [])
    .map(([group]) => [
      group,
      instance!.refs[group] as Array<VForm> | undefined,
    ])
    .filter(([_, r]) => r !== undefined)
    .reduce(
      (acc, [group, r]) => {
        return { ...acc, [group as string]: r![0] as VForm };
      },
      {} as { [group: string]: VForm },
    ),
);
if (props.manualValidityListener) {
  props.manualValidityListener((group) => {
    const ref = formRefs.value[group];
    if (ref) {
      ref.validate();
    }
  });
}

const $metadata = useMetadata();
const metadata = computed(() => $metadata.allMetadataByKey(type.value) ?? {});
const missing = computed(() => {
  const values = Object.keys(metadata.value).filter(
    (key) => !implementedKeys[type.value]?.includes(key),
  );
  // TODO: Convert this to an integration test or something similar.
  values.forEach((key) =>
    console.log(
      `backend has reported new metadata with key ${key} on type ${props.type}`,
    ),
  );
  emit("update:show-missing-section", values.length > 0);
  return values;
});

const inputs = ref(new Map<string, MetadataInput>());
watch(metadata, () => {
  // The expected case is that this will never be called.
  // HOWEVER: In some circumstances the fields could have their state saved,
  //  e.g. navigating to a different page after uploading one protocol and then returning.
  //  In such cases, the form validation will succeed, but the corresponding keys
  //  will not be set in the inputs map above.
  //  That's why explicitly setting the value iff there is a value is a good idea.
  Object.entries(metadata.value).forEach(([key, data]) => {
    if (isValidMetadata(data as WithValue<Metadata>)) {
      inputs.value.set(key, metadataToInput(data as WithValue<Metadata>));
    }
  });
});
</script>
