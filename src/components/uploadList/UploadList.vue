<template>
  <v-container>
    <v-row>
      <v-col>
        <PaginatedList
          v-model:tag="uploadFilter"
          :title="$t('depositReturn.uploadTitle')"
          :filter="{
            before: undefined as DateTime | undefined,
            after: undefined as DateTime | undefined,
            lectureIds: undefined as Lecture['id'][] | undefined,
          }"
          :label="$t('depositReturn.uploadFilter.label')"
          :query="{
            document: uploadQuery,
            variables: (count, tag, filter) => {
              const filters: UploadFilter[] = [
                { tag },
                {
                  document: {
                    documentType: [
                      DocumentType.OralExam,
                      DocumentType.OralReexam,
                    ],
                  },
                },
                { rewardAvailable: true, depositAvailable: true },
              ];
              if (filter.after !== undefined) {
                filters.push({ createdAfter: filter.after.toISO() });
              }
              if (
                filter.lectureIds !== undefined &&
                filter.lectureIds.length > 0
              ) {
                filters.push({ document: { lectureIds: filter.lectureIds } });
              }
              return { count, filters };
            },
            data: (tag, filter, result) => {
              return result.uploads.results;
            },
          }"
          :refetch="() => refetchUpload"
          load-initial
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
                        selectedUpload = undefined;
                      } else if (item.state === UploadState.Pending) {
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
                          width: {
                            max: '50vw',
                          },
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
                          width: {
                            max: '50vw',
                          },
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
          v-model:tag="depositFilter"
          :title="$t('depositReturn.depositTitle')"
          :filter="{
            after: undefined as DateTime | undefined,
            before: undefined as DateTime | undefined,
            lectureIds: selectedUpload?.lectureIds,
          }"
          :label="$t('depositReturn.depositFilter.label')"
          :preconditions="[
            () => selectedUpload !== undefined,
            (tag) => tag !== undefined,
          ]"
          :not-ready-label="$t('depositReturn.selectUploadFirstLabel')"
          :query="{
            document: depositQuery,
            variables: (count, tag, filter) => {
              const filters: DepositFilter[] = [];
              if (
                filter.lectureIds != undefined &&
                filter.lectureIds.length > 0
              ) {
                filters.push({ lectureIds: filter.lectureIds });
              }
              if (filter.after != undefined) {
                filters.push({ createdAfter: filter.after!.toISO() });
              }
              if (filter.before != undefined) {
                filters.push({ createdBefore: filter.before!.toISO() });
              }
              if (tag != undefined) {
                filters.push({ tag });
              }
              return {
                filters,
                count,
              };
            },
            data: (tag, filter, result) => {
              if (selectedUpload?.tag == undefined) {
                return result.deposits.results;
              } else {
                let filter = tag ?? selectedUpload!.tag;
                // Order the entries by the levenshtein distance regarding the filtered tag
                // This ensures that if the student uses the same tag, the matching upload is first or if there was a typo, the actual upload is shown in the first entries
                return result.deposits.results
                  .map((deposit) => ({
                    deposit,
                    distance: levenshtein(deposit.tag, filter),
                  }))
                  .sort((a, b) => a.distance - b.distance)
                  .map(({ deposit }) => deposit);
              }
            },
          }"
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
              <v-icon :icon="mdiLink" />
              {{ moneyValueToString(item.value) }}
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
import { ref, watch } from "vue";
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
import PaginatedList from "./PaginatedList.vue";
import { useCart } from "@/stores/cart";
import { useDialog } from "@/stores/dialog";
import type { TypedDocumentNode } from "@apollo/client";
import { usePreferences } from "@/stores/preferences";

const $dialog = useDialog();

const $cart = useCart();
const $lectures = storeToRefs(useLectures());
const $preferences = usePreferences();

const linkSearchBoxes = ref(
  $preferences.getPreference(
    "depositReturn.linkSearchBoxes",
    false,
  )! as boolean,
);

const uploadFilter = ref<string>("");
const depositFilter = ref<string>("");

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
  query uploads($count: Int!, $filters: [UploadFilter!]!) {
    uploads(filters: $filters, count: $count) {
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

const refetchUpload = ref(false);
const refetch = () => {
  refetchUpload.value = true;
  refetchUpload.value = false;
};

const depositQuery = graphql(`
  query getDepositsToReturn($count: Int!, $filters: [DepositFilter!]!) {
    deposits(count: $count, filters: $filters) {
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
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  infer _V
>
  ? U
  : never)["uploads"]["results"][0];
const selectUpload = (item: UploadItem) => {
  selectedUpload.value = {
    id: item.id,
    tag: item.tag ?? undefined,
    created: item.created,
    lectureIds: item.document.lectures.map(({ id }) => id),
    reward: item.rewardAvailable,
    state: item.state,
  };
};
</script>
