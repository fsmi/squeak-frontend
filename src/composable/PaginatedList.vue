<template>
  <v-row>
    <v-col>
      <slot name="title">
        <h2 class="h2">{{ title ?? "" }}</h2>
      </slot>
    </v-col>
  </v-row>
  <slot v-if="withSearch" name="filter">
    <v-hover>
      <template #default="{ isHovering, props: hover }">
        <div v-bind="hover">
          <InlineEdit
            ref="edit"
            v-model="tag"
            density="default"
            variant="outlined"
            :prepend-inner-icon="undefined"
            :label="label"
            @update:editted-value="tag = $event"
          >
            <template #append-inner>
              <v-fade-transition>
                <v-icon
                  v-if="clearable && isHovering"
                  transition="fade-transition"
                  :icon="mdiCloseCircle"
                  @click="ref?.reset()"
                />
              </v-fade-transition>
              <v-menu v-if="modelFilter" :close-on-content-click="false">
                <template #activator="{ props: _props }">
                  <v-btn v-bind="_props" :icon="mdiFilter" variant="flat" />
                </template>
                <v-card min-width="300">
                  <v-container>
                    <v-row>
                      <v-col
                        v-for="key in Object.keys(modelFilter!)"
                        :key="key"
                        :cols="12"
                      >
                        <!-- @vue-ignore It is sadly not possible to iterate over the keys of F in a type sense. We assume that users keep the types sane. -->
                        <slot
                          :name="`filter-${key}`"
                          :[key]="modelFilter[key]"
                          :update="
                            (value: unknown) => (modelFilter[key] = value)
                          "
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
        </div>
      </template>
    </v-hover>
  </slot>
  <!-- min-height="30vh" max-height="30vh"  -->
  <v-list class="overflow-y-auto">
    <template v-if="conditionsMet !== true">
      <slot name="not-ready">
        <v-list-item
          :title="notReadyLabel ?? $t('paginatedList.notReadyLabel')"
        />
      </slot>
    </template>
    <template v-else-if="data.loading.value">
      <slot name="loading">
        <v-progress-linear indeterminate />
      </slot>
    </template>
    <template v-else-if="data.pageItems.value.length === 0">
      <slot name="no-data">
        <v-list-item :title="noDataLabel ?? $t('paginatedList.noDataLabel')" />
      </slot>
    </template>
    <template v-else>
      <slot name="prepend-first-item" />
      <slot
        v-for="(item, index) in (sorted ? data.sortedPageItems : data.pageItems)
          .value"
        :key="index"
        name="item"
        :item="item"
      >
        <v-list-item
          class="rounded-lg mb-1"
          :disabled="
            itemDisabled !== undefined ? itemDisabled(item as T) : false
          "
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
      </slot>
    </template>
  </v-list>
  <v-container>
    <v-row v-if="mobilePagination === false">
      <v-col
        :cols="6"
        :sm="2"
        class="d-flex align-center text-body-1 text-medium-emphasis order-1"
      >
        {{ $t("documentSelection.totalAvailable") }}
        {{ data.totalAvailable.value }}
      </v-col>
      <v-spacer />
      <v-col class="order-3 order-md-2">
        <v-pagination
          v-model="data.pageOneIndexed.value"
          :class="{ deactivate_last: data.pages.value > 5 }"
          :total-visible="7"
          :length="data.pages.value"
        />
      </v-col>
      <v-spacer />
      <v-col :cols="6" :sm="2" class="order-2 order-md-3">
        <v-select
          v-model="data.itemsPerPage.value"
          :label="$t(itemsPerPageLabel)"
          variant="outlined"
          hide-details
          :items="itemsPerPage"
        />
      </v-col>
    </v-row>
    <template v-else>
      <v-row>
        <v-col>
          <v-select
            v-model="data.itemsPerPage.value"
            :label="$t(itemsPerPageLabel)"
            variant="outlined"
            hide-details
            :items="itemsPerPage"
          />
        </v-col>
        <v-spacer />
        <v-col
          class="d-flex align-center text-body-1 text-medium-emphasis order-1"
        >
          {{ $t("documentSelection.totalAvailable") }}
          {{ data.totalAvailable.value }}
        </v-col>
      </v-row>
      <v-row>
        <v-spacer />
        <v-col>
          <v-pagination
            v-model="data.pageOneIndexed.value"
            :class="{ deactivate_last: data.pages.value > 5 }"
            :total-visible="7"
            :length="data.pages.value"
          />
        </v-col>
        <v-spacer />
      </v-row>
    </template>
  </v-container>
</template>

<script setup lang="ts" generic="F, T, V, D, A">
import InlineEdit from "@/components/core/inlineEdit.vue";
import { mdiCloseCircle, mdiFilter } from "@mdi/js";
import type { PaginatedData } from "@/utils/PaginatedData";
import { computed, useTemplateRef } from "vue";

const data = defineModel<PaginatedData<T, V, D, A>>({
  required: true,
});

const ref = useTemplateRef("edit");

const {
  label = undefined,
  withSearch = false,
  title = undefined,
  noDataLabel = undefined,
  notReadyLabel = undefined,
  itemDisabled = undefined,
  preconditions = [() => true],
  clearable = true,
  itemsPerPage = [
    { value: 5, title: "5" },
    { value: 10, title: "10" },
    { value: 25, title: "25" },
    { value: 50, title: "50" },
  ],
  mobilePagination = false,
  itemsPerPageLabel = "documentSelection.documentTable.itemCountLabel",
} = defineProps<{
  label?: string;
  title?: string;
  preconditions?: ((tag: string | undefined) => boolean)[];
  noDataLabel?: string;
  notReadyLabel?: string;
  withSearch?: boolean;
  itemDisabled?: (item: T) => boolean;
  sorted?: boolean;
  clearable?: boolean;
  itemsPerPage?: { value: number; title: string }[];
  mobilePagination?: boolean;
  itemsPerPageLabel?: string;
}>();
const tag = defineModel<string>("tag");
const modelFilter = defineModel<Partial<F>>("filter");
const conditionsMet = computed(() =>
  preconditions.reduce((prev, cur) => cur(tag.value) || prev, false),
);

// const query = useQuery()
</script>

<style>
/* Disable the last page */
.deactivate_last li:nth-last-child(2) {
  pointer-events: none;
  opacity: 0.38;
}
</style>
