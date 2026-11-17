<template>
  <v-form
    v-model="isValid"
    :validate-on="readonly ? 'input' : 'eager input'"
    @submit.prevent
  >
    <v-list
      v-for="[group, keys] in metadataAdministrationGroupedOrder[type]"
      :key="group"
    >
      <v-list-item-title>
        <span class="font-weight-bold">
          {{ $t(`metadataFilter.advanced.groupHeaders.${group}`) }}
        </span>
      </v-list-item-title>
      <v-container>
        <v-row>
          <v-col
            v-for="key in keys"
            :key="key"
            class="d-flex justify-center align-center ma-0 px-2 pt-2"
            v-bind="metadataAdministrationDisplaySize[type][key]"
          >
            <component
              :is="metadataFormComponents[key]"
              :metadata="metadataByKey[key] ?? metadataDefinition[key]"
              :sizes="{ sm: 12, cols: 12 }"
              :multiple="key === 'course_list'"
              density="compact"
              clearable
              simple
              tooltip="description"
              :readonly="readonly"
              :manual-error="!readonly"
              :hide-details="readonly"
              :rules="
                readonly
                  ? []
                  : [
                      (data: unknown) => {
                        if (metadataDefinition[key].type === 'Boolean') {
                          if (metadataDefinition[key].optional) {
                            return true;
                          } else if (data === undefined || data === null) {
                            return false;
                          }
                          return true;
                        } else {
                          if (metadataDefinition[key].optional) {
                            return true;
                          }
                          if (Array.isArray(data)) {
                            return data.length > 0;
                          } else {
                            return !!data;
                          }
                        }
                      },
                    ]
              "
              @update:metadata="
                ($event: WithValue<Metadata>) => {
                  if (!($event.key in metadataByKey)) {
                    metadataByKey[$event.key] = $event;
                  } else {
                    metadataByKey[$event.key].value = $event.value;
                  }
                  isDirty = true;
                }
              "
            />
          </v-col>
        </v-row>
      </v-container>
    </v-list>
    <v-container>
      <v-row v-if="!readonly">
        <v-col>
          <v-btn
            variant="flat"
            color="primary"
            :text="$t('metadataAdministration.submitLabel')"
            @click="submitUpdate"
          />
        </v-col>
      </v-row>
    </v-container>
  </v-form>
</template>
<script setup lang="ts">
import {
  metadataAdministrationDisplaySize,
  metadataAdministrationGroupedOrder,
} from "@/config/constants";
import type {
  DocumentType,
  MetadataInputPair,
} from "@/model/generated/graphql";
import { useMetadata } from "@/stores/metadata";
import { usePreferences } from "@/stores/preferences";
import { metadataFormComponents } from "@/utils/MetadataFormComponents";
import {
  metadataToInput,
  type Metadata,
  type WithValue,
} from "@/utils/MetadataOperation";
import { computed, ref, watch } from "vue";
const $metadata = useMetadata();
const isValid = ref(null);
const isDirty = ref(false);
const props = defineProps<{
  type: DocumentType;
  metadata: WithValue<Metadata>[];
  readonly?: boolean;
}>();
const emit = defineEmits<{
  (e: "update", metadata: MetadataInputPair[]): void;
}>();
const metadataDefinition = $metadata.allMetadataByKey(props.type) ?? {};
const metadataByKey = computed(() => {
  return props.metadata.reduce(
    (acc, cur) => {
      acc[cur.key] = cur;
      return acc;
    },
    {} as { [key: string]: WithValue<Metadata> },
  );
});

const submitUpdate = () => {
  if (props.readonly) {
    return;
  }
  if (isValid.value === true) {
    emit(
      "update",
      Object.values(metadataByKey.value).map((m) => ({
        key: m.key,
        value: metadataToInput(m),
      })),
    );
  }
};

if (!usePreferences()["metadataAdministration.automaticSubmit.value"]) {
  watch(
    [isValid, metadataByKey],
    () => {
      if (isDirty.value) {
        submitUpdate();
        isDirty.value = false;
      }
    },
    { deep: true },
  );
}
</script>
