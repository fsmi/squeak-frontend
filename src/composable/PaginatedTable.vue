<template>
  <v-data-table
    :id="id"
    v-model="selectedIds"
    v-model:items-per-page="data.itemsPerPage.value"
    v-model:expanded="expandedIds"
    :item-value="idKey"
    :loading="data.loading.value"
    :loading-text="$t('documentSelection.documentTable.loadingLabel')"
    :show-select="selectedIds !== undefined"
    show-expand
    no-filter
    :items="data.pageItems.value"
    v-bind="$attrs"
  >
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.index="{ index }">
      {{ data.actualIndex(index + 1) }}
    </template>
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps" />
    </template>
    <template #expanded-row="_props">
      <slot name="expanded-row" v-bind="_props" />
    </template>
    <template #bottom>
      <v-container>
        <v-row>
          <v-col
            :cols="3"
            :sm="2"
            class="d-flex align-center text-body-1 text-medium-emphasis"
          >
            {{ $t("documentSelection.totalAvailable") }}
            {{ data.totalAvailable.value }}
          </v-col>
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
          <v-col :cols="3" :sm="2">
            <v-select
              v-model="data.itemsPerPage.value"
              :label="$t('documentSelection.documentTable.itemCountLabel')"
              variant="outlined"
              hide-details
              :items="[
                { value: 10, title: '10' },
                { value: 25, title: '25' },
                { value: 50, title: '50' },
                { value: 100, title: '100' },
              ]"
            />
          </v-col>
        </v-row>
      </v-container>
    </template>
  </v-data-table>
</template>
<script setup lang="ts" generic="T, V, D, A">
import { useI18n } from "vue-i18n";
import { type PaginatedData } from "@/utils/PaginatedData";
import { ref } from "vue";

const { t: $t } = useI18n();

const data = defineModel<PaginatedData<T, V, D, A>>({
  required: true,
});
const selectedIds = defineModel<(string | number)[] | undefined>(
  "selectedIds",
  {
    required: false,
    default: undefined,
  },
);
const expandedIds = defineModel<string[]>("expandedIds", {
  required: false,
  default: [],
});
const { id: id, idKey = "id" } = defineProps<{
  id: string;
  idKey?: string;
}>();
</script>

<style>
/* Disable the last page */
.deactivate_last li:nth-last-child(2) {
  pointer-events: none;
  opacity: 0.38;
}
</style>
