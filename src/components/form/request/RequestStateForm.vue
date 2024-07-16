<template>
  <v-select
    v-model="model"
    v-bind="$attrs"
    :multiple="multiple"
    :items="Object.values(RequestState)"
    :placeholder="$t('examAdministration._headings.state')"
    :clearable="multiple"
    :closable-chips="multiple"
    @update:model-value="emit('update:model-value', $event)"
  >
    <template #item="{ props: _props, item }">
      <v-list-item
        v-bind="_props"
        :title="$t(RequestStateToLocalizationId[item.raw as RequestState])"
      />
    </template>
    <template v-if="multiple" #chip="{ item }">
      <v-chip
        :text="$t(RequestStateToLocalizationId[item.raw as RequestState])"
      />
    </template>
    <template v-else #selection="{ item }">
      {{ $t(RequestStateToLocalizationId[item.raw as RequestState]) }}
    </template>
  </v-select>
</template>
<script setup lang="ts">
import { RequestState } from "@/model/generated/graphql";
import { RequestStateToLocalizationId } from "@/utils/RequestState";
defineProps<{ multiple?: boolean }>();
const model = defineModel<RequestState[] | RequestState>({ required: true });
const emit = defineEmits<{
  (e: "update:model-value", v: RequestState[] | RequestState): void;
}>();
</script>
