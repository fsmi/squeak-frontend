<template>
  <div v-if="!itemSelect">
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-select
      v-model="model"
      :label="label ?? $t(`form.documentType`)"
      variant="outlined"
      :density="undefined"
      :items="items"
      v-bind="$attrs"
      @update:model-value="
        model = $event;
        emit('update:model-value', $event);
      "
    >
      <template #selection="{ item }">
        {{ $t(item.title) }}
      </template>
      <template #item="{ props: _props, item }">
        <v-list-item v-bind="_props" :title="$t(item.title)"> </v-list-item>
      </template>
    </v-select>
  </div>
  <template v-else>
    <v-item-group v-model="model" mandatory selected-class="text-primary">
      <v-tooltip
        v-if="!!tooltip"
        activator="parent"
        :text="tooltip"
        location="end"
      />
      <v-container>
        <v-row>
          <v-col v-for="item in items" :key="item.title">
            <v-item
              v-slot="{ selectedClass, toggle, isSelected }"
              :value="item.value"
            >
              <v-card
                variant="tonal"
                rounded
                :class="['flex-column align-center', selectedClass]"
                height="200"
                @click="toggle"
              >
                <v-radio :model-value="isSelected" />

                <div class="text-h4 font-weight-medium flex-grow-1 text-center">
                  {{ $t(item.title) }}
                </div>
                <div class="text-h6 v-col text-center">
                  {{ $t(item.title + "Hint") }}
                </div>
              </v-card>
            </v-item>
          </v-col>
        </v-row>
      </v-container>
    </v-item-group>
  </template>
</template>
<script setup lang="ts">
import { DocumentType } from "@/model/generated/graphql";
import { DocumentTypeToLocalizationId } from "@/utils/DocumentType";

const props = defineProps<{
  itemSelect?: boolean;
  tooltip?: string;
  label?: string;
  items?: DocumentType[];
}>();
const model = defineModel<DocumentType>({ required: true });

const items = (props.items ?? Object.values(DocumentType)).map((d) => ({
  title: DocumentTypeToLocalizationId[d],
  value: d,
}));

const emit = defineEmits<{
  (e: "update:model-value", v: DocumentType): void;
}>();
</script>
