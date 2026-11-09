<template>
  <v-expansion-panels>
    <paginated-list
      v-model="data"
      v-model:tag="filter"
      :label="$t('orders.filterLabel')"
      with-search
    >
      <template #loading>
        <v-skeleton-loader v-for="i in 5" :key="i" type="list-item-two-line" />
      </template>
      <template #item="{ item: order }">
        <v-expansion-panel class="pa-0 ma-0">
          <v-expansion-panel-title class="pa-0 ma-0">
            <v-list-item
              :key="order.id"
              :variant="itemDisabled(order as T) ? 'tonal' : 'text'"
              class="rounded-lg mb-1"
              :ripple="clickable !== false"
              :class="{ 'not-clickable': clickable !== true }"
              @click="
                if (clickable) {
                  emit('click', order as T);
                }
              "
            >
              <v-list-item-title
                >{{ order.tag }}
                <v-chip density="compact">
                  {{ toCustomLocaleDateString(new Date(order.created)) }}
                </v-chip>
              </v-list-item-title>
              <v-list-item-subtitle class="text-wrap">
                {{ getCombinedNameString(order.lectures) }}
              </v-list-item-subtitle>
            </v-list-item>
            <template #actions="{ expanded }">
              <slot name="append" :order="order" />
              <v-btn
                v-if="showDelete"
                :icon="mdiDelete"
                variant="text"
                :disabled="itemDisabled(order as T)"
                @click="() => deleteConfirmOrder(order as T)"
              />
              <v-btn
                v-if="$slots.expanded"
                class="animate"
                :icon="mdiChevronDown"
                :class="expanded ? 'rotate' : ''"
                variant="text"
              />
            </template>
          </v-expansion-panel-title>
        </v-expansion-panel>
        <v-expansion-panel-text>
          <slot name="expanded" :order="order" />
        </v-expansion-panel-text>
      </template>
    </paginated-list>
  </v-expansion-panels>
</template>

<script
  setup
  generic="
    T extends DeepPick<
      Order,
      | 'id'
      | 'tag'
      | 'lectures.id'
      | 'lectures.displayName'
      | 'documents.id'
      | 'created'
      | 'customerId'
    >,
    V,
    D,
    A = void
  "
  lang="ts"
>
import { mdiChevronDown, mdiDelete } from "@mdi/js";
import { type Order } from "@/model/generated/graphql";
import { getCombinedNameString } from "@/utils/DataParsingService";
import { useI18n } from "vue-i18n";
import { toCustomLocaleDateString } from "@/utils/Locale";
import { useDialog } from "@/stores/dialog";
import PaginatedList from "@/composable/PaginatedList.vue";
import { type PaginatedData } from "@/utils/PaginatedData";
import type { DeepPick } from "@/utils/DeepPick";

const TAG = "OrderList";

const $dialog = useDialog();
const { t } = useI18n();

const { itemDisabled = () => false } = defineProps<{
  itemDisabled?: (order: T) => boolean;
  clickable?: boolean;
  showDelete?: boolean;
}>();

const data = defineModel<PaginatedData<T, V, D, A>>("data", { required: true });
const filter = defineModel<string>("filter", { required: true });

const emit = defineEmits<{
  (e: "click", order: T): void;
  (e: "delete", order: T): void;
}>();

const deleteConfirmOrder = (order: T) => {
  $dialog.show({
    message: t("orders.deleteOrderDialog.message", { orderTag: order.tag }),
    abortLabel: t("orders.deleteOrderDialog.abort"),
    confirmLabel: t("orders.deleteOrderDialog.confirm"),
    callbackFn: () => {
      info(TAG, `Attempting to delete order ${order.tag ?? order.id}`);
      emit("delete", order);
    },
  });
};
</script>
<style lang="scss">
.not-clickable {
  cursor: default !important;

  & .v-list-item__overlay {
    opacity: 0 !important;
  }
}
</style>
