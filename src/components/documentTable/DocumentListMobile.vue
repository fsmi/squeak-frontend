<template>
  <v-list density="compact">
      <v-list-item>
        <lecture-comment-box :documents="documents" />
      </v-list-item>
      <v-list-item
        v-for="item in documents"
        :key="item.id"
        :variant="$cart.hasDocument(item.id) ? 'tonal' : 'text'"
        :class="{
          'private-doc': !item.public,
        }"
        class="rounded-lg mb-1"
        @click="toggleCartItem(item)"
      >
        <v-list-item-title class="text-wrap">
          {{ getCombinedNameString(item.lectures) }}
          &centerdot;
          {{ getCombinedNameString(item.examiners) }}
        </v-list-item-title>
        <v-list-item-subtitle class="mb-0 pb-0">
          <v-icon :icon="DocumentTypeToIcon[item.type]" />

          &centerdot;
          {{ item.semester }}
          &centerdot;
          {{ item.numPages }}
          {{ $t("documentSelection.documentTable.pageCountColumnLabel") }}
        </v-list-item-subtitle>
        <v-card-actions class="mt-1 pl-0 ml-0 pt-0">
          <div class="d-inline">
            <v-chip
              v-if="item.rating === Rating.Excellent"
              label
              variant="tonal"
              large
              color="yellow-darken-2"
              :text="$t('documentSelection.documentTable.excellent')"
              :prepend-icon="mdiSeal"
            />
            <v-chip
              v-else-if="item.rating === Rating.NeedsImprovement"
              label
              large
              color="red-darken-2"
              :prepend-icon="mdiThumbDown"
              :text="$t('documentSelection.documentTable.needsImprovement')"
            />
          </div>
          <v-spacer />
          <v-btn
            v-if="item.downloadable && item.file"
            density="compact"
            variant="text"
            :icon="mdiDownload"
            :href="item.file"
            target="_blank"
            @click.stop
          />
          <v-btn
            v-else-if="item.file"
            density="compact"
            variant="text"
            :icon="mdiEye"
            :href="item.file"
            target="_blank"
            @click.stop
            @click="useViewDocument(item.file)"
          />
          <v-btn
            v-if="item.file"
            density="compact"
            variant="text"
            :icon="mdiSquareEditOutline"
            @click.stop
          />
          <v-btn
            v-if="!$cart.hasDocument(item.id)"
            variant="text"
            density="compact"
            :icon="mdiCart"
            @click="$cart.addDocument(item)"
            @click.stop
          />
          <v-btn
            v-else
            variant="text"
            class="text-error"
            density="compact"
            :icon="mdiCartRemove"
            @click="$cart.removeDocument(item.id)"
            @click.stop
          />
        </v-card-actions>
      </v-list-item>
  </v-list>
</template>

<script setup lang="ts">
import {
  mdiCart,
  mdiCartRemove,
  mdiDownload,
  mdiEye,
  mdiSeal,
  mdiSquareEditOutline,
  mdiThumbDown,
} from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { watch } from "vue";
import LectureCommentBox from "@/components/documentTable/LectureCommentBox.vue";
import { graphql } from "@/model/generated";
import { Rating, type DocumentFilter } from "@/model/generated/graphql";
import type { PartialDocument } from "@/stores/cart";
import { getCombinedNameString } from "@/utils/DataParsingService";
import { DocumentTypeToIcon } from "@/utils/DocumentType";
import { useCart } from "@/stores";
import { computed } from "vue";
import { useViewDocument } from "@/utils/ViewDocument";

const $cart = useCart();
const props = defineProps({
  filterData: {
    type: Object as () => DocumentFilter[],
    required: true,
  },
});

const { result, refetch } = useQuery(
  graphql(`
    query documentData($filters: [DocumentFilter!]!) {
      documents(cursor: null, filters: $filters) {
        results {
          id
          type
          lectures {
            id
            displayName
            comment
          }
          examiners {
            displayName
          }
          numPages
          semester
          rating
          downloadable
          file
          public
        }
      }
    }
  `),
  {
    filters: props.filterData,
  },
);
watch(
  () => props.filterData,
  () => {
    refetch({ filters: props.filterData });
  },
);
const documents = computed(() => result.value?.documents.results || []);

function toggleCartItem(item: PartialDocument) {
  if ($cart.hasDocument(item.id)) {
    $cart.removeDocument(item.id);
  } else {
    $cart.addDocument(item);
  }
}
</script>

<style scoped>
.private-doc {
  background-color: #fcf8e3;
}

.private-doc:hover {
  background-color: #faf2cc !important;
}
</style>
