<template>
  <v-select
    v-model="model"
    v-bind="$attrs"
    :multiple="multiple"
    :items="Object.values(RequestState)"
    :placeholder="$t('examAdministration._headings.state')"
    :clearable="multiple"
    :closable-chips="multiple"
    @update:model-value="emit('update', $event)"
  >
    <template #item="{ props: _props, item }">
      <v-list-item
        v-bind="_props"
        :title="$t(`examAdministration._state.${item.raw}`)"
      />
    </template>
    <template v-if="multiple" #chip="{ item }">
      <v-chip :text="$t(`examAdministration._state.${item.raw}`)" />
    </template>
    <template v-else #selection="{ item }">
      {{ $t(`examAdministration._state.${item.raw}`) }}
    </template>
  </v-select>
</template>
<script setup lang="ts">
import { RequestState } from "@/model/generated/graphql";
defineProps<{ multiple?: boolean }>();
const model = defineModel<RequestState[] | RequestState>({ required: true });
const emit = defineEmits<{
  (e: "update", v: RequestState[] | RequestState): void;
}>();
</script>
