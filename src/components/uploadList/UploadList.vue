<template>
  <v-container>
    <v-row>
      <v-col>
        <PaginatedList
          v-model:tag="uploadFilter"
          v-model="uploadData"
          with-search
          :title="$t('depositReturn.uploadTitle')"
          :label="$t('depositReturn.uploadFilter.label')"
          :filter="modelUploadFilters"
          :item-disabled="
            ({ id }) =>
              $cart.cart.returnDeposits.find(
                ({ upload }) => upload?.id === id,
              ) !== undefined
          "
        >
          <template #append-inner>
            <v-btn
              :active="linkSearchBoxes"
              :icon="mdiLinkVariant"
              variant="flat"
              @click="linkSearchBoxes = !linkSearchBoxes"
            />
          </template>
          <template #filter-after="{ after, update }">
            <DateForm
              :date="after"
              :label="$t('depositReturn.uploadFilter.uploadedAfterLabel')"
              clearable
              @update:model-value="update($event)"
            />
          </template>
          <template #filter-before="{ before, update }">
            <DateForm
              :date="before"
              :label="$t('depositReturn.uploadFilter.uploadedBeforeLabel')"
              clearable
              @update:model-value="update($event)"
            />
          </template>
          <template #filter-lectureIds="{ lectureIds, update }">
            <LectureSelection
              :model-value="lectureIds"
              :lectures="$lectures.data"
              clearable
              @update:model-value="update($event)"
            />
          </template>
          <template #item-title="{ item }">
            <upload-state-icon :upload-state="item.state" />
            {{ item.tag ?? item.deposit?.tag }}
            <v-chip density="compact">
              {{ toCustomLocaleDateString(new Date(item.created)) }}
            </v-chip>
            <v-chip v-if="item.deposit" density="compact">
              <v-icon :icon="mdiLink" />
              {{ moneyValueToString(item.deposit.value) }}
            </v-chip>
          </template>
          <template #item-subtitle="{ item }">
            <document-type-icon :document-type="item.document.type" />
            {{ getCombinedNameString(item.document.lectures) }}
          </template>
          <template #actions="{ item }">
            <v-btn
              v-if="item.document.file"
              :icon="mdiEye"
              variant="flat"
              @click="useViewDocument(item.document.file)"
            />
            <v-tooltip :text="$t('depositReturn.selectUploadForMatching')">
              <template #activator="{ props: _props }">
                <v-btn
                  v-bind="_props"
                  :icon="
                    selectedUpload?.id == item.id
                      ? mdiCheckboxIntermediate
                      : mdiCheckboxBlankOutline
                  "
                  variant="flat"
                  @click="
                    () => {
                      if (selectedUpload !== undefined) {
                        if (selectedUpload.id === item.id) {
                          selectUpload(undefined);
                          return;
                        } else {
                          selectUpload(undefined);
                        }
                      }
                      if (item.state === UploadState.Pending) {
                        $dialog.dialog = {
                          open: true,
                          title: $t('depositReturn.stateDialog.pending.title'),
                          message: $t(
                            'depositReturn.stateDialog.pending.message',
                          ),
                          abortLabel: $t(
                            'depositReturn.stateDialog.pending.stillProceed',
                          ),
                          confirmLabel: $t(
                            'depositReturn.stateDialog.pending.viewFile',
                          ),
                          abortCallback: () => selectUpload(item),
                          callbackFn: () =>
                            useViewDocument(item.document.file!),
                          handleDismissAsAbort: false,
                          width: { max: '50vw' },
                        };
                      } else if (item.state === UploadState.Rejected) {
                        $dialog.dialog = {
                          open: true,
                          title: $t('depositReturn.stateDialog.rejected.title'),
                          message: $t(
                            'depositReturn.stateDialog.rejected.message',
                          ),
                          abortLabel: $t(
                            'depositReturn.stateDialog.rejected.stillProceed',
                          ),
                          confirmLabel: $t(
                            'depositReturn.stateDialog.rejected.viewFile',
                          ),
                          abortCallback: () => selectUpload(item),
                          callbackFn: () =>
                            useViewDocument(item.document.file!),
                          handleDismissAsAbort: false,
                          width: { max: '50vw' },
                        };
                      } else {
                        selectUpload(item);
                      }
                    }
                  "
                />
              </template>
            </v-tooltip>
          </template>
        </PaginatedList>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <PaginatedList
          v-model="depositData"
          v-model:tag="depositFilter"
          v-model:filter="modelDepositFilter"
          with-search
          sorted
          :title="$t('depositReturn.depositTitle')"
          :label="$t('depositReturn.depositFilter.label')"
          :preconditions="[
            () => selectedUpload !== undefined,
            (tag) => tag !== undefined && tag.trim() !== '',
            () =>
              modelDepositFilter.after !== undefined ||
              modelDepositFilter.before !== undefined ||
              modelUploadFilters !== undefined,
          ]"
          :not-ready-label="$t('depositReturn.selectUploadFirstLabel')"
          :item-disabled="
            ({ id }) =>
              $cart.cart.returnDeposits.find(
                ({ deposit }) => deposit.id === id,
              ) !== undefined
          "
        >
          <template #append-inner>
            <v-btn
              :active="linkSearchBoxes"
              :icon="mdiLinkVariant"
              variant="flat"
              @click="linkSearchBoxes = !linkSearchBoxes"
            />
          </template>
          <template #filter-before="{ before, update }">
            <DateForm
              :date="before"
              :label="$t('depositReturn.depositFilter.createdBeforeLabel')"
              clearable
              @update:model-value="update($event)"
            />
          </template>
          <template #filter-after="{ after, update }">
            <DateForm
              :date="after"
              :label="$t('depositReturn.depositFilter.createdAfterLabel')"
              clearable
              @update:model-value="update($event)"
            />
          </template>
          <template #filter-lectureIds="{ lectureIds, update }">
            <LectureSelection
              :model-value="lectureIds"
              :lectures="$lectures.data"
              @update:model-value="update($event)"
            />
          </template>
          <template #item-title="{ item }">
            {{ item.tag }}
            <v-chip density="compact">
              {{ toCustomLocaleDateString(new Date(item.created)) }}
            </v-chip>
            <v-chip density="compact">
              <v-icon :icon="mdiLink" /> {{ moneyValueToString(item.value) }}
            </v-chip>
          </template>
          <template #item-subtitle="{ item }">
            {{ getCombinedNameString(item.lectures) }}
          </template>
          <template #actions="{ item }">
            <v-btn
              :icon="mdiCartPlus"
              variant="flat"
              @click="
                () => {
                  if (selectedUpload === undefined) {
                    $cart.addReturnDeposit({
                      id: item.id,
                      tag: item.tag,
                      value: item.value,
                    });
                  } else {
                    $cart.addReturnDeposit(
                      { id: item.id, tag: item.tag, value: item.value },
                      {
                        id: selectedUpload!.id,
                        tag: selectedUpload!.tag,
                        lectureIds: selectedUpload!.lectureIds,
                        rewardAvailable: selectedUpload!.reward,
                        payoutReward: selectedUpload!.reward,
                        state: selectedUpload!.state,
                      },
                    );
                  }
                  selectedUpload = undefined;
                }
              "
            />
          </template>
        </PaginatedList>
      </v-col>
    </v-row>
  </v-container>
  <!-- <v-btn
    class="mb-2"
    color="primary"
    variant="outlined"
    :text="$t('depositReturn.deleteDepositButtonLabel')"
    @click="
      () => {
        dialogProps = {
          isOpen: true,
        };
        //@ts-ignore
        return $refs.selectDepositDialog
          .open()
          .then((depositId: string) => returnDeposit(depositId, null, true));
      }
    "
  /> -->
</template>

<script setup lang="ts">
import {
  mdiCartPlus,
  mdiCheckboxBlankOutline,
  mdiCheckboxIntermediate,
  mdiEye,
  mdiLink,
  mdiLinkVariant,
} from "@mdi/js";
import { computed, ref, watch } from "vue";
import DocumentTypeIcon from "@/components/iconsWithTooltip/DocumentTypeIcon.vue";
import UploadStateIcon from "@/components/iconsWithTooltip/UploadStateIcon.vue";
import { graphql } from "@/model/generated";
import {
  getCombinedNameString,
  moneyValueToString,
} from "@/utils/DataParsingService";
import { toCustomLocaleDateString } from "@/utils/Locale";
import { useViewDocument } from "@/utils/ViewDocument";
import {
  DocumentType,
  UploadState,
  type DepositFilter,
  type DocumentUpload,
  type Lecture,
  type UploadFilter,
} from "@/model/generated/graphql";
import levenshtein from "js-levenshtein";
import DateForm from "../form/DateForm.vue";
import LectureSelection from "../form/LectureSelection.vue";
import { storeToRefs } from "pinia";
import { useLectures } from "@/stores/lectures";
import { DateTime } from "luxon";
import { useCart } from "@/stores/cart";
import { useDialog } from "@/stores/dialog";
import type { TypedDocumentNode } from "@apollo/client";
import { usePreferences } from "@/stores/preferences";
import PaginatedList from "@/composable/PaginatedList.vue";
import { usePaginatedData } from "@/utils/PaginatedData.js";

const $dialog = useDialog();

const $cart = useCart();
const $lectures = storeToRefs(useLectures());
const $preferences = usePreferences();

const linkSearchBoxes = ref(
  $preferences.get("depositReturn.linkSearchBoxes", true),
);

const uploadFilter = ref<string | undefined>("");
const depositFilter = ref<string | undefined>("");

const selectedUpload = ref<
  | {
      id: DocumentUpload["id"];
      tag: DocumentUpload["tag"];
      lectureIds: Lecture["id"][];
      created: DocumentUpload["created"];
      reward: DocumentUpload["rewardAvailable"];
      state: DocumentUpload["state"];
    }
  | undefined
>(undefined);

watch(selectedUpload, () => {
  if (linkSearchBoxes.value) {
    depositFilter.value = selectedUpload?.value?.tag ?? "";
  }
});
watch(uploadFilter, () => {
  if (linkSearchBoxes.value === true) {
    depositFilter.value = uploadFilter.value;
  }
});

const uploadQuery = graphql(`
  query uploads(
    $itemsPerPage: Int!
    $cursor: Cursor
    $filters: [UploadFilter!]!
  ) {
    uploads(filters: $filters, cursor: $cursor, count: $itemsPerPage) {
      totalAvailable
      cursor
      results {
        id
        tag
        created
        state
        rewardAvailable
        depositAvailable
        document {
          lectures {
            id
            displayName
          }
          file
          type
        }
        deposit {
          id
          tag
          value
        }
      }
    }
  }
`);

const modelUploadFilters = ref({
  before: undefined as DateTime | undefined,
  after: undefined as DateTime | undefined,
  lectureIds: undefined as Lecture["id"][] | undefined,
});
const uploadFilters = computed<UploadFilter[]>(() => {
  const filters: UploadFilter[] = [
    {
      document: {
        documentType: [DocumentType.OralExam, DocumentType.OralReexam],
      },
    },
    { rewardAvailable: true, depositAvailable: true },
  ];

  if (uploadFilter.value !== undefined) {
    filters.push({ tag: uploadFilter.value });
  }

  if (modelUploadFilters.value.after !== undefined) {
    filters.push({ createdAfter: modelUploadFilters.value.after.toISO() });
  }
  if (
    modelUploadFilters.value.lectureIds !== undefined &&
    modelUploadFilters.value.lectureIds.length > 0
  ) {
    filters.push({
      document: { lectureIds: modelUploadFilters.value.lectureIds },
    });
  }

  return filters;
});

const uploadData = usePaginatedData(
  {
    query: uploadQuery,
    additionalFetchData: () => {},
    extractCursor: (data) => data.uploads.cursor,
    extractData: (data) => data.uploads.results,
    extractTotal: (data) => data.uploads.totalAvailable,
  },
  5,
  uploadFilters,
  { TAG: "UploadList" },
);

const refetchUpload = ref(false);
const _refetch = () => {
  refetchUpload.value = true;
  refetchUpload.value = false;
};

const depositQuery = graphql(`
  query getDepositsToReturn(
    $itemsPerPage: Int!
    $cursor: Cursor
    $filters: [DepositFilter!]!
  ) {
    deposits(count: $itemsPerPage, filters: $filters, cursor: $cursor) {
      cursor
      totalAvailable
      results {
        id
        tag
        created
        value
        lectures {
          displayName
        }
      }
    }
  }
`);

type UploadItem = (typeof uploadQuery extends TypedDocumentNode<
  infer U,
  infer _V
>
  ? U
  : never)["uploads"]["results"][0];
const selectUpload = (item: UploadItem | undefined) => {
  if (item !== undefined) {
    selectedUpload.value = {
      id: item.id,
      tag: item.tag ?? undefined,
      created: item.created,
      lectureIds: item.document.lectures.map(({ id }) => id),
      reward: item.rewardAvailable,
      state: item.state,
    };
  } else {
    selectedUpload.value = undefined;
  }
  depositFilter.value = selectedUpload.value?.tag ?? "";
  modelDepositFilter.value = {
    after: undefined,
    before: undefined,
    lectureIds: selectedUpload.value?.lectureIds,
  };
  console.log("selected", selectedUpload);
};

const modelDepositFilter = ref({
  after: undefined as DateTime | undefined,
  before: undefined as DateTime | undefined,
  lectureIds: selectedUpload.value?.lectureIds,
});

const depositFilters = computed(() => {
  const filters: DepositFilter[] = [];
  if (
    modelDepositFilter.value.lectureIds != undefined &&
    modelDepositFilter.value.lectureIds.length > 0
  ) {
    filters.push({ lectureIds: modelDepositFilter.value.lectureIds });
  }
  if (modelDepositFilter.value.after != undefined) {
    filters.push({ createdAfter: modelDepositFilter.value.after!.toISO() });
  }
  if (modelDepositFilter.value.before != undefined) {
    filters.push({ createdBefore: modelDepositFilter.value.before!.toISO() });
  }
  if (depositFilter.value != undefined) {
    filters.push({ tag: depositFilter.value });
  }
  return filters;
});

const depositData = usePaginatedData(
  {
    query: depositQuery,
    additionalFetchData: () => {},
    extractCursor: (data) => data.deposits.cursor,
    extractData: (data) => data.deposits.results,
    extractTotal: (data) => data.deposits.totalAvailable,
  },
  5,
  depositFilters,
  {
    TAG: "DepositList",
    sortby: (data, _, _new) => {
      // Order the entries by the levenshtein distance regarding the filtered tag
      // This ensures that if the student uses the same tag, the matching upload is first or if there was a typo, the actual upload is shown in the first entries

      return data
        .map((deposit) => ({
          deposit,
          distance: levenshtein(
            deposit.tag,
            depositFilter.value ?? selectedUpload.value?.tag ?? "",
          ),
        }))
        .sort((a, b) => a.distance - b.distance)
        .map(({ deposit }) => deposit);
    },
  },
);
</script>
