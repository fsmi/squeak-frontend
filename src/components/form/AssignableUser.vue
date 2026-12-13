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
      :label="label ?? $t('form.assignableUser')"
      :items="items"
      item-title="displayName"
      item-value="identifier"
      :variant="variant"
      :prepend-inner-icon="model ? mdiPencil : mdiPlus"
      return-object
      :clearable="clearable"
      v-bind="$attrs"
      no-filter
      auto-select-first
      @update:search="
        (search: string) => {
          query.refetch({
            filters: [{ displayName: search, identifier: search }],
          });
        }
      "
      @update:model-value="emit('update:user', $event)"
      @click:clear="emit('clear')"
    >
      <template #item="{ item, props: _props }">
        <v-list-item
          v-bind="_props"
          :title="item.raw.displayName ?? '-'"
          :subtitle="item.raw.identifier"
        />
      </template>
    </v-autocomplete>
  </div>
</template>
<script setup lang="ts">
import { mdiPencil, mdiPlus } from "@mdi/js";
import type { User, UserFilter } from "@/model/generated/graphql";
import { ref, watchEffect } from "vue";
import { useQuery } from "@vue/apollo-composable/compat";
import { graphql } from "@/model/generated";
import { useQueryResult } from "@/utils/ResultWrapper";

const TAG = "AssignableUser";

const model = ref<Pick<User, "displayName" | "identifier"> | undefined>();
const props = defineProps<{
  modelValue?: User["identifier"];
  tooltip?: string;
  label?: string;
  clearable?: boolean;
  variant?: "outlined" | "filled" | "solo" | "plain";
}>();
const emit = defineEmits<{
  (e: "update:user", user: Pick<User, "identifier" | "displayName">): void;
  (e: "clear"): void;
}>();

const items = ref<Pick<User, "displayName" | "identifier">[]>([]);
const query = useQuery(
  graphql(`
    query getAssignableUser($filters: [UserFilter!]!) {
      users(filters: $filters) {
        identifier
        displayName
      }
    }
  `),
  { filters: [] as UserFilter[] },
);
useQueryResult(
  query,
  (result) => {
    if (result.users) {
      debug(TAG, `Successfully fetched assignable users`, {
        users: result.users,
      });
      items.value = result.users;
    } else {
      debug(TAG, `Failed to fetch assignable users`, result);
    }
  },
  false,
);

watchEffect(() => {
  if (props.modelValue) {
    model.value = items.value.find(
      (user) => user.identifier === props.modelValue,
    );
  }
});
</script>
