<template>
  <paginated-list v-model="data">
    <template #prepend-first-item>
      <v-list-item v-if="showLectureNotes">
        <lecture-comment-box :documents="data.pageItems.value" />
      </v-list-item>
    </template>
    <template #item="{ item }">
      <v-list-item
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
        <v-card-actions>
          <v-row class="d-flex flex-wrap ga-1 ps-1">
            <v-chip
              v-if="item.rating === Rating.Excellent"
              label
              size="small"
              density="comfortable"
              variant="tonal"
              color="yellow-darken-2"
              :text="$t('documentSelection.documentTable.excellent')"
              :prepend-icon="mdiSeal"
            />
            <v-chip
              v-else-if="item.rating === Rating.NeedsImprovement"
              label
              size="small"
              density="comfortable"
              color="red-darken-2"
              :prepend-icon="mdiThumbDown"
              :text="$t('documentSelection.documentTable.needsImprovement')"
            />
            <comment-icon
              v-if="item.publicComment"
              :comment="item.publicComment"
              label
            />
            <comment-icon
              v-if="item.internalComment"
              :comment="item.internalComment"
              :icon="mdiCommentAlert"
              color="alert"
              label
            />
          </v-row>
          <v-spacer />
          <v-btn
            v-if="item.downloadable && item.file"
            density="compact"
            variant="text"
            :icon="mdiDownload"
            target="_blank"
            @click="downloadDocument(item.file, 'document')"
            @click.stop
          />
          <v-btn
            v-else-if="
              item.file && $auth[Permission.AccessInternalDocumentData]
            "
            density="compact"
            variant="text"
            :icon="mdiEye"
            @click.stop="useViewDocument(item.file)"
          />
          <v-btn
            v-if="!$cart.hasDocument(item.id)"
            variant="text"
            density="compact"
            :icon="mdiCart"
            @click.stop="$cart.addDocument(item)"
          />
          <v-btn
            v-else
            variant="text"
            class="text-error"
            density="compact"
            :icon="mdiCartRemove"
            @click.stop="$cart.removeDocument(item.id)"
          />
        </v-card-actions>
      </v-list-item>
      <v-divider />
    </template>
  </paginated-list>
  <v-list density="compact"> </v-list>
</template>

<script setup lang="ts">
import {
  mdiCart,
  mdiCartRemove,
  mdiCommentAlert,
  mdiDownload,
  mdiEye,
  mdiSeal,
  mdiThumbDown,
} from "@mdi/js";
import LectureCommentBox from "@/components/documentTable/LectureCommentBox.vue";
import { graphql } from "@/model/generated";
import {
  Permission,
  Rating,
  type DocumentFilter,
} from "@/model/generated/graphql";
import type { PartialDocument } from "@/stores/cart";
import { getCombinedNameString } from "@/utils/DataParsingService";
import { DocumentTypeToIcon } from "@/utils/DocumentType";
import { useCart } from "@/stores/cart";
import { downloadDocument, useViewDocument } from "@/utils/ViewDocument";
import { useAuth } from "@/stores/auth";
import CommentIcon from "../iconsWithTooltip/CommentIcon.vue";
import PaginatedList from "@/composable/PaginatedList.vue";
import { usePaginatedData } from "@/utils/PaginatedData.js";
import { usePreferences } from "@/stores/preferences.js";

const $auth = useAuth();
const $cart = useCart();
const $preferences = usePreferences();
defineProps<{
  showLectureNotes?: boolean;
}>();
const filterData = defineModel<DocumentFilter[]>("filterData", {
  required: true,
});

const data = usePaginatedData(
  {
    query: graphql(`
      query fetchDocumentDataMobile(
        $filters: [DocumentFilter!]!
        $itemsPerPage: Int!
        $cursor: Cursor
        $hasInternalDataPermission: Boolean!
      ) {
        documents(count: $itemsPerPage, cursor: $cursor, filters: $filters) {
          totalAvailable
          cursor
          results {
            id
            type
            lectures {
              id
              displayName
              comment
              availableRewards {
                documentType
                language
              }
            }
            examiners {
              displayName
            }
            internalComment @include(if: $hasInternalDataPermission)
            publicComment
            languages
            numPages
            semester
            rating
            downloadable
            file
            public
            ... on WrittenExam {
              solution
            }
          }
        }
      }
    `),
    additionalFetchData: () => ({
      hasInternalDataPermission: $auth["ACCESS_INTERNAL_DOCUMENT_DATA"],
    }),
    extractCursor: (data) => data.documents.cursor,
    extractData: (data) => data.documents.results,
    extractTotal: (data) => data.documents.totalAvailable,
  },
  $preferences["documents.defaultItemsPerPage.value"],
  filterData,
  { TAG: "DocumentTableMobile" },
);

function toggleCartItem(item: PartialDocument) {
  if ($cart.hasDocument(item.id)) {
    $cart.removeDocument(item.id);
  } else {
    $cart.addDocument(item);
    $cart.prepareDocument(item.id);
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
