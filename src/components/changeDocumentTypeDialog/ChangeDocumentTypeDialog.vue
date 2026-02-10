<template>
  <v-dialog
    v-model="dialogModel"
    max-width="800"
    @after-leave="
      () => {
        if (submitted === false) {
          emit('on:abort', fromDocumentType);
        }
      }
    "
  >
    <template #activator="{ props: _props }">
      <slot
        name="activator"
        :props="_props"
        :activate="
          (documentType: DocumentType) => {
            targetDocumentType = documentType;
            dialogModel = true;
          }
        "
      />
    </template>
    <template #default="{ isActive }">
      <v-card>
        <v-card-text>
          <v-form v-if="groups !== undefined" v-model="isValid" @submit.prevent>
            <v-card
              v-for="[group, keys] in groups"
              :key="group"
              :title="$t('metadataFilter.advanced.groupHeaders.' + group)"
              :elevation="0"
            >
              <v-card-text>
                <v-container>
                  <v-row>
                    <template v-for="key in keys" :key="key">
                      <component
                        :is="metadataFormComponents[key]"
                        v-if="model[key]"
                        class="mt-2"
                        :metadata="model[key]"
                        tooltip="description"
                        :sizes="{ sm: 12, cols: 12 }"
                        :multiple="key === 'course_list'"
                        density="default"
                        :rules="[
                          (data: unknown) => {
                            if (typeof data !== 'boolean') {
                              return model[key].optional || !!data;
                            }
                            return true;
                          },
                        ]"
                        @update:input="
                          () => {}
                          // inputs.set(key, $event);
                          // emit('update:model-value', inputs);
                        "
                      >
                        <template #title="{ question }">
                          <div class="mb-2">
                            <p>
                              {{
                                question +
                                `${model[key].optional ? "" : " (&#x22C6;)"}`
                              }}
                            </p>
                          </div>
                        </template>
                      </component>
                    </template>
                  </v-row>
                </v-container>
              </v-card-text>
            </v-card>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-btn
            :text="$t('examAdministration.createExamRequestButton')"
            color="primary"
            :disabled="!isValid"
            variant="tonal"
            @click="
              () => {
                if (isValid) {
                  emit(
                    'on:submit',
                    targetDocumentType!,
                    Object.values(model) as WithValue<Metadata[]>,
                  );
                  submitted = true;
                  isActive.value = false;
                }
              }
            "
          />
        </v-card-actions>
      </v-card>
    </template>
  </v-dialog>
</template>
<script setup lang="ts">
import { metadataGroupedOrder } from "@/config/constants";
import type { DocumentType } from "@/model/generated/graphql";
import { useMetadata } from "@/stores/metadata";
import { metadataFormComponents } from "@/utils/MetadataFormComponents";
import type { Metadata, WithValue } from "@/utils/MetadataOperation";
import { storeToRefs } from "pinia";
import { ref, watch, watchEffect } from "vue";

const props = defineProps<{
  fromDocumentType: DocumentType;
  toDocumentType?: DocumentType;
  currentMetadata: WithValue<Metadata[]>;
}>();

const dialogModel = defineModel<boolean>("dialog", {
  required: false,
  default: false,
});

const emit = defineEmits<{
  "on:submit": [DocumentType, WithValue<Metadata[]>];
  "on:abort": [DocumentType];
}>();

const $metadata = storeToRefs(useMetadata());
const model = ref<{ [key: string]: WithValue<Metadata> | Metadata }>({});
const targetDocumentType = ref(props.toDocumentType);

watchEffect(() => {
  if (targetDocumentType.value === undefined) {
    return;
  }
  const entries = $metadata.metadatas.value[targetDocumentType.value].map(
    (m) => [m.key, m],
  );

  if (
    entries.length === 0 &&
    // add a safety debounce as this watchEffect could be called again
    // due to the targetDocumentType being changed by model updates externally.
    targetDocumentType.value !== props.fromDocumentType &&
    dialogModel.value
  ) {
    emit("on:submit", targetDocumentType.value, []);
    dialogModel.value = false;
  }

  const data = Object.fromEntries(entries);
  for (const key in data) {
    const entry = props.currentMetadata.find(({ key: k }) => k === key);
    if (entry) {
      data[key] = entry;
    }
  }
  model.value = data;
  groups.value = metadataGroupedOrder[targetDocumentType.value];
});

const isValid = ref(false);
const submitted = ref(false);
const groups = ref(
  targetDocumentType.value
    ? metadataGroupedOrder[targetDocumentType.value]
    : undefined,
);
</script>
