<template>
  <lecture-comment-box :documents="documents" />
  <v-table>
    <thead>
      <tr>
        <th>
          <input v-model="allSelected" type="checkbox" />
        </th>
        <th>
          {{ $t("documentSelection.documentTable.enumerationColumnLabel") }}
        </th>
        <th />
        <th>{{ $t("documentSelection.documentTable.lecturesColumnLabel") }}</th>
        <th>
          {{ $t("documentSelection.documentTable.examinersColumnLabel") }}
        </th>
        <th>{{ $t("documentSelection.documentTable.semesterColumnLabel") }}</th>
        <th>
          {{ $t("documentSelection.documentTable.pageCountColumnLabel") }}
        </th>
        <th />
        <th />
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="(item, index) in documents"
        :key="item.id"
        :class="{
          'public-doc': !item.public,
          'selected-doc': cart.hasDocument(item.id),
        }"
      >
        <td>
          <input
            v-model="selectedDocumentsIds"
            :value="item.id"
            type="checkbox"
          />
        </td>
        <td>{{ index + 1 }}</td>
        <td>
          <DocumentTypeIcon :document-type="item.type" />
          <RatingIcon
            v-if="item.rating !== Rating.Neutral"
            :rating="item.rating"
          />
        </td>
        <td>{{ getCombinedNameString(item.lectures) }}</td>
        <td>{{ getCombinedNameString(item.examiners) }}</td>
        <td>{{ item.semester }}</td>
        <td class="text-right">{{ item.numPages }}</td>
        <td>
          <div style="display: flex; gap: 0.25em">
              <v-btn
                v-if="!cart.hasDocument(item.id)"
                :icon="mdiCart"
                variant="text"
                rounded="pill"
                @click="() => addToCart(item.id)"
              />
              <v-btn
                v-else
                :icon="mdiCartRemove"
                variant="text"
                rounded="pill"
                @click="() => removeFromCart(item.id)"
              />
          </div>
        </td>
        <td>
          <div style="display: flex">
            <v-btn
              v-if="item.file && item.downloadable"
              :icon="mdiDownload"
              :href="item.file"
              variant="text"
              rounded="pill"
              target="_blank"
            />
            <!-- <v-btn
              v-else-if="item.file && !item.downloadable"
              :icon="mdiEye"
              variant="flat"
              rounded="pill"
              @click="$useViewDocument(item.file)"
            /> -->
          </div>
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
import { mdiCart, mdiCartRemove, mdiDownload, mdiEye } from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { computed, ref, watch } from "vue";
import LectureCommentBox from "@/components/documentTable/LectureCommentBox.vue";
import DocumentTypeIcon from "@/components/iconsWithTooltip/DocumentTypeIcon.vue";
import RatingIcon from "@/components/iconsWithTooltip/RatingIcon.vue";
import { graphql } from "@/model/generated";
import { Rating, type DocumentFilter } from "@/model/generated/graphql";
import { getCombinedNameString } from "@/utils/DataParsingService";
import { useI18n } from 'vue-i18n';
import { useCartStore } from "@/stores";

const { t: $t } = useI18n();
const { cart } = useCartStore();
// const { $useCart, $i18n } = useNuxtApp();

const selectedDocumentsIds = ref<string[]>([]);

const allSelected = computed({
  get: () =>
    documents.value.filter((document) => !isSelected(document.id)).length == 0,
  set(newAllSelected) {
    if (newAllSelected) {
      selectedDocumentsIds.value = documents.value.map(
        (document) => document.id,
      );
    } else {
      selectedDocumentsIds.value = [];
    }
  },
});

function isSelected(documentId: string): boolean {
  return selectedDocumentsIds.value.includes(documentId);
}

function addToCart(documentId: string): void {
  function addOne(documentId: string) {
    if (!cart.hasDocument(documentId)) {
      const document = documents.value.find(
        (someDoc) => someDoc.id === documentId,
      );

      if (document === undefined) {
        throw new Error(
          $t("documentTable.documentSelectedNotAvailable", {
            documentId,
          }),
        );
      }

      cart.addDocument(document);
    }
  }

  if (isSelected(documentId)) {
    for (let selectedDocId of selectedDocumentsIds.value) {
      addOne(selectedDocId);
    }
  } else {
    addOne(documentId);
  }
}

function removeFromCart(documentId: string): void {
  if (isSelected(documentId)) {
    for (let selectedDocId of selectedDocumentsIds.value) {
      cart.removeDocument(selectedDocId);
    }
  } else {
    cart.removeDocument(documentId);
  }
}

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
</script>

<style scoped>
.public-doc {
  background-color: #fcf8e3;
}

.public-doc:hover {
  background-color: #faf2cc !important;
}

/* TODO: Resolve to same color as list-item variant tonal */
.selected-doc {
  background-color: #e4e4e4 !important;
}
</style>
