<template>
  <v-row>
    <v-col>
      <slot name="title">
        <h2 class="h2">{{ title ?? "" }}</h2>
      </slot>
    </v-col>
    <v-col :sm="2" :md="3" :cols="4">
      <v-select
        v-model="itemCount"
        :label="$t('paginatedList.entries')"
        variant="outlined"
        density="compact"
        :items="[5, 10, 25, 50, 100]"
      />
    </v-col>
  </v-row>
  <InlineEdit
    v-model="tag"
    density="default"
    variant="outlined"
    :prepend-inner-icon="undefined"
    :label="label"
  >
    <template #append-inner>
      <v-menu :close-on-content-click="false">
        <template #activator="{ props: _props }">
          <v-btn v-bind="_props" :icon="mdiFilter" variant="flat" />
        </template>
        <v-card min-width="300">
          <v-container>
            <v-row>
              <v-col v-for="key in Object.keys(filter!)" :key="key" :cols="12">
                <!-- @vue-ignore It is sadly not possible to iterate over the keys of F in a type sense. We assume that users keep the types sane. -->
                <slot
                  :name="`filter-${key}`"
                  :[key]="modelFilter[key]"
                  :update="(value: unknown) => (modelFilter[key] = value)"
                  >{{ `filter-${key}` }}</slot
                >
              </v-col>
            </v-row>
          </v-container>
        </v-card>
      </v-menu>
      <slot name="append-inner" />
    </template>
  </InlineEdit>
  <!-- min-height="30vh" max-height="30vh"  -->
  <v-list class="overflow-y-auto">
    <template v-if="conditionsMet !== true">
      <slot name="not-ready">
        <v-list-item
          :title="notReadyLabel ?? $t('paginatedList.notReadyLabel')"
        />
      </slot>
    </template>
    <template v-else-if="items == undefined || items.length == 0">
      <slot name="no-data">
        <v-list-item :title="noDataLabel ?? $t('paginatedList.noDataLabel')" />
      </slot>
    </template>
    <v-list-item
      v-for="(item, index) in items"
      v-else
      :key="index"
      class="rounded-lg mb-1"
      :disabled="itemDisabled !== undefined ? itemDisabled(item as T) : false"
    >
      <v-list-item-title>
        <slot name="item-title" :item="item" />
      </v-list-item-title>
      <v-list-item-subtitle class="text-wrap">
        <slot name="item-subtitle" :item="item" />
      </v-list-item-subtitle>
      <template #append="_props">
        <slot name="actions" v-bind="_props" :item="item" />
      </template>
    </v-list-item>
  </v-list>
</template>

<script
  setup
  lang="ts"
  generic="T, Q, V extends OperationVariables, F extends {}"
>
import type { OperationVariables, TypedDocumentNode } from "@apollo/client";
import InlineEdit from "../core/inlineEdit.vue";
import { mdiFilter } from "@mdi/js";
import { computed, ref } from "vue";
import { watch } from "vue";
import { useQueryV } from "@/utils/Apollo";
import { useQueryResult } from "@/utils/ResultWrapper";

type QueryPaginatedList<
  T,
  Q,
  V extends OperationVariables,
  F extends object,
> = {
  document: TypedDocumentNode<Q, V>;
  variables: (count: number, tag: string | undefined, filter: Partial<F>) => V;
  data: (tag: string | undefined, filter: Partial<F>[], result: Q) => T[];
};

const props = withDefaults(
  defineProps<{
    label: string;
    filter: Partial<F>;
    query: QueryPaginatedList<T, Q, V, F>;
    refetch?: () => boolean;
    loadInitial?: boolean;
    title?: string;
    preconditions?: ((tag: string | undefined) => boolean)[];
    noDataLabel?: string;
    notReadyLabel?: string;
    itemDisabled?: (item: T) => boolean;
  }>(),
  {
    refetch: undefined,
    loadInitial: undefined,
    title: undefined,
    noDataLabel: undefined,
    notReadyLabel: undefined,
    itemDisabled: undefined,
    preconditions: () => [() => true],
  },
);
const tag = defineModel<string | undefined>("tag");
const modelFilter = ref<Partial<F>>({});
watch(props, (props) => (modelFilter.value = props.filter), { deep: true });

const items = ref<T[] | undefined>(undefined);
const itemCount = ref(5);
const alreadyFetching = ref(false);

const conditionsMet = computed(() =>
  props.preconditions.reduce((prev, cur) => cur(tag.value) || prev, false),
);

function fetch() {
  if (!conditionsMet.value) {
    return;
  }
  const result = useQueryV(
    props.query.document,
    props.query.variables(
      itemCount.value,
      tag.value,
      modelFilter.value as Partial<F>,
    ),
  );

  useQueryResult(
    result,
    (result) =>
      (items.value = props.query.data(tag.value, modelFilter.value, result)),
  );
}

if (props.loadInitial == true) {
  fetch();
}

watch(
  [itemCount, modelFilter, tag],
  () => {
    if (!alreadyFetching.value) {
      alreadyFetching.value = true;
      fetch();
      alreadyFetching.value = false;
    }
  },
  { deep: true },
);

// const query = useQuery()
</script>
