<template>
  <v-container>
    <v-row>
      <v-col>
        <PaginatedList
          v-model:tag="uploadFilter"
          title="Hochgeladene Protokolle"
          :filter="{
            after: undefined as DateTime | undefined,
            before: undefined as DateTime | undefined,
            lectureIds: undefined as Lecture['id'][] | undefined,
          }"
          label="depositReturn.filterLabel"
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
              if (filter.after != undefined) {
                filters.push({ createdAfter: filter.after.toISO() });
              }
              if (
                filter.lectureIds != undefined &&
                filter.lectureIds.length > 0
              ) {
                filters.push({ document: { lectureIds: filter.lectureIds } });
              }
              return { count, filters };
            },
            data: (tag, filter, result) => {
              console.log(result.uploads.results);
              return result.uploads.results;
            },
          }"
          :refetch="() => refetchUpload"
          load-initial
        >
          <template #filter-after="{ after, update }">
            <DateForm
              :date="after"
              :label="$t('examAdministration._filter.semesterAfter')"
              clearable
              @update:model-value="update($event)"
            />
          </template>
          <template #filter-before="{ before, update }">
            <DateForm
              :date="before"
              :label="$t('examAdministration._filter.semesterAfter')"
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

            <!-- <v-btn
              :icon="mdiCashRefund"
              variant="flat"
              :disabled="!item.depositAvailable"
              @click="
                () => {
                  if (item.deposit) {
                    returnDeposit(item.deposit.id, item.id);
                  } else {
                    dialogProps = {
                      isOpen: true,
                      lectureIds: getCombinedIds(item.document.lectures),
                      tagFilter: item.tag ?? '',
                    };
                    //@ts-ignore
                    return $refs.selectDepositDialog
                      .open()
                      .then((depositId: string) =>
                        returnDeposit(depositId, item.id),
                      );
                  }
                }
              "
            /> -->
            <v-btn
              :icon="
                selectedUpload?.id == item.id
                  ? mdiCheckboxIntermediate
                  : mdiCheckboxBlankOutline
              "
              variant="flat"
              @click="
                console.log('test');
                selectedUpload =
                  selectedUpload?.id == item.id
                    ? undefined
                    : {
                        id: item.id,
                        tag: item.tag ?? undefined,
                        created: item.created,
                        lectureIds: item.document.lectures.map(({ id }) => id),
                      };
              "
            />
            <!-- <v-btn
              :icon="mdiCashPlus"
              variant="flat"
              :disabled="!item.rewardAvailable"
              @click="payoutReward(item.id)"
            /> -->
          </template>
        </PaginatedList>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <PaginatedList
          :title="'Pfandeinträge'"
          :tag="selectedUpload?.tag ?? undefined"
          :filter="{
            after: undefined as DateTime | undefined,
            before: undefined as DateTime | undefined,
            lectureIds: selectedUpload?.lectureIds,
          }"
          label="test"
          :precondition="selectedUpload !== undefined"
          :not-ready-label="'Wähle zuerst einen Pfandeintrag aus'"
          :query="{
            document: depositQuery,
            variables: (count, tag, filter) => {
              const filters: DepositFilter[] = [];
              console.log('filter', filter, tag);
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
        >
          <template #filter-before="{ before, update }">
            <DateForm
              :date="before"
              :label="$t('examAdministration._filter.semesterAfter')"
              clearable
              @update:model-value="update($event)"
            />
          </template>
          <template #filter-after="{ after, update }">
            <DateForm
              :date="after"
              :label="$t('examAdministration._filter.semesterAfter')"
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
        </PaginatedList>
        <!-- <InlineEdit
          v-model="depositFilter.tag"
          density="default"
          variant="outlined"
          :prepend-inner-icon="undefined"
          :label="$t('depositReturn.filterLabel')"
        >
          <template #append-inner>
            <v-menu :close-on-content-click="false">
              <template #activator="{ props }">
                <v-btn v-bind="props" :icon="mdiFilter" variant="flat" />
              </template>
              <v-card min-width="300">
                <v-list>
                  <v-list-item>
                    <DateForm
                      :date="depositFilter.before"
                      :label="$t('examAdministration._filter.semesterAfter')"
                      clearable
                      @update:model-value="
                        depositFilter.before = $event
                        // refetch();
                      "
                    />
                  </v-list-item>
                  <v-list-item>
                    <DateForm
                      :semester="depositFilter.after"
                      :label="$t('examAdministration._filter.semesterBefore')"
                      clearable
                      @update:model-value="
                        depositFilter.after = $event
                        // refetch();
                      "
                    />
                  </v-list-item>
                  <v-list-item>
                    <LectureSelection
                      v-model="depositFilter.lectureIds"
                      :lectures="$lectures.data"
                    />
                  </v-list-item>
                </v-list>
              </v-card>
            </v-menu>
          </template>
        </InlineEdit>
        <v-list min-height="30vh" max-height="30vh" class="overflow-y-auto">
          <template v-if="deposits == undefined"> Ha, leer </template>
          <v-list-item
            v-for="deposit in deposits"
            v-else
            :key="deposit.id"
            class="rounded-lg mb-1"
          >
            <v-list-item-title>
              {{ deposit.tag }}
              <v-chip density="compact">
                {{ toCustomLocaleDateString(new Date(deposit.created)) }}
              </v-chip>

              <v-chip density="compact">
                <v-icon :icon="mdiLink" />
                {{ moneyValueToString(deposit.value) }}
              </v-chip>
            </v-list-item-title>
            <v-list-item-subtitle class="text-wrap">
              {{ getCombinedNameString(deposit.lectures) }}
            </v-list-item-subtitle>
            <template #append>
              <v-btn
                v-if="upload.document.file"
                :icon="mdiEye"
                variant="flat"
                @click="useViewDocument(upload.document.file)"
              />

              <v-btn
                :icon="mdiCashRefund"
                variant="flat"
                :disabled="!upload.depositAvailable"
                @click="
                  () => {
                    if (upload.deposit) {
                      returnDeposit(upload.deposit.id, upload.id);
                    } else {
                      dialogProps = {
                        isOpen: true,
                        lectureIds: getCombinedIds(upload.document.lectures),
                        tagFilter: upload.tag ?? '',
                      };
                      //@ts-ignore
                      return $refs.selectDepositDialog
                        .open()
                        .then((depositId: string) =>
                          returnDeposit(depositId, upload.id),
                        );
                    }
                  }
                "
              />
              <v-btn
                :icon="mdiCashPlus"
                variant="flat"
                :disabled="!upload.rewardAvailable"
                @click="payoutReward(upload.id)"
              />
            </template>
          </v-list-item>
        </v-list> -->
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
  <await-dialog
    ref="selectDepositDialog"
    v-slot="{ resolve }"
    v-model="dialogProps.isOpen"
  >
    <v-card max-width="max-content">
      <deposit-selector
        :initial-tag-filter="dialogProps.tagFilter"
        :lecture-ids="dialogProps.lectureIds"
        @select="(depositId) => resolve(depositId)"
      />
    </v-card>
  </await-dialog>
</template>

<script setup lang="ts">
import {
  mdiCashPlus,
  mdiCashRefund,
  mdiCheckboxBlank,
  mdiCheckboxBlankOutline,
  mdiCheckboxIntermediate,
  mdiCheckboxMarked,
  mdiCheckboxMarkedOutline,
  mdiDelete,
  mdiEye,
  mdiLink,
  mdiSelect,
} from "@mdi/js";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import AwaitDialog from "@/components/core/awaitDialog.vue";
import DepositSelector from "@/components/depositSelector/DepositSelector.vue";
import DocumentTypeIcon from "@/components/iconsWithTooltip/DocumentTypeIcon.vue";
import UploadStateIcon from "@/components/iconsWithTooltip/UploadStateIcon.vue";
import { graphql } from "@/model/generated";
import {
  getCombinedIds,
  getCombinedNameString,
  moneyValueToString,
} from "@/utils/DataParsingService";
import { useStores } from "@/stores";
import { useToasts } from "@/stores/toasts";
import { useCatchError } from "@/utils/ResultWrapper";
import { toCustomLocaleDateString } from "@/utils/Locale";
import { useAccounting } from "@/stores/accounting";
import { useViewDocument } from "@/utils/ViewDocument";
import {
  DocumentType,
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

const { $transactions, $accounting } = useStores();
const $toast = useToasts();
const { t } = useI18n();
const $lectures = storeToRefs(useLectures());
const uploadFilter = ref<string>("");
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

const selectedUpload = ref<
  | {
      id: DocumentUpload["id"];
      tag: DocumentUpload["tag"];
      lectureIds: Lecture["id"][];
      created: DocumentUpload["created"];
    }
  | undefined
>(undefined);
const dialogProps = ref<{
  isOpen: boolean;
  lectureIds?: string[];
  tagFilter?: string;
}>({ isOpen: false });
const refetchUpload = ref(false);
const refetch = () => {
  refetchUpload.value = true;
  refetchUpload.value = false;
};

const { mutate: mutateReturnDeposit } = useMutation(
  graphql(`
    mutation returnDeposit(
      $paymentMethodId: PaymentMethodId!
      $accountingPositionId: AccountingPositionId!
      $depositId: DepositId!
      $force: Boolean!
      $uploadId: UploadId
    ) {
      returnDeposit(
        paymentMethodId: $paymentMethodId
        accountingPositionId: $accountingPositionId
        depositId: $depositId
        force: $force
        uploadId: $uploadId
      ) {
        __typename
        ... on Transaction {
          accountingPosition {
            id
            name
            billingPoints {
              id
              timestamp
            }
          }
          associatedTag
          id
          isUndone
          isStorno
          lectures {
            displayName
          }
          netValue
          serialId
          taxes
          timestamp
          transactionType
          value
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);
const returnDeposit = async (
  depositId: string,
  uploadId: string | null,
  force = false,
) => {
  const accountingPositionId = $accounting.selected;
  if (accountingPositionId === undefined) {
    $toast.error(t("accounting.noAccountingPositionSelectedMessage"));
    return false;
  }
  const result = await mutateReturnDeposit({
    depositId,
    uploadId,
    force,
    accountingPositionId,
    // TODO: Use correct paymentMethod id.
    paymentMethodId: useAccounting().defaultPaymentMethod!.id,
  });
  useCatchError(result, (data) => {
    if (data.returnDeposit.__typename === "Transaction") {
      $transactions.add(data.returnDeposit);
      refetch();
      $toast.success(
        t("depositReturn.returnedUploadToastMessage", {
          lectures: getCombinedNameString(data.returnDeposit.lectures),
          value: moneyValueToString(data.returnDeposit.value),
        }),
      );
    } else {
      $toast.error(
        data.returnDeposit.errorCode + ": " + data.returnDeposit.msg,
      );
    }
  });
};

const { mutate: mutatePayoutReward } = useMutation(
  graphql(`
    mutation payoutReward(
      $paymentMethodId: PaymentMethodId!
      $accountingPositionId: AccountingPositionId!
      $uploadId: UploadId!
      $force: Boolean!
    ) {
      payoutReward(
        paymentMethodId: $paymentMethodId
        accountingPositionId: $accountingPositionId
        uploadId: $uploadId
        force: $force
      ) {
        __typename
        ... on Transaction {
          accountingPosition {
            id
            name
            billingPoints {
              id
              timestamp
            }
          }
          associatedTag
          id
          isUndone
          isStorno
          lectures {
            displayName
          }
          netValue
          serialId
          taxes
          timestamp
          transactionType
          value
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);
const payoutReward = async (uploadId: string) => {
  const accountingPositionId = $accounting.selected;
  if (accountingPositionId === undefined) {
    $toast.error(t("accounting.noAccountingPositionSelectedMessage"));
    return false;
  }
  const result = await mutatePayoutReward({
    uploadId,
    force: false,
    accountingPositionId,
    // TODO: Use correct paymentMethod id.
    paymentMethodId: useAccounting().defaultPaymentMethod!.id,
  });
  useCatchError(result, (data) => {
    if (data.payoutReward.__typename === "Transaction") {
      $transactions.add(data.payoutReward);
      refetch();
      $toast.success(
        t("depositReturn.payedOutRewardToastMessage", {
          lectures: getCombinedNameString(data.payoutReward.lectures),
          value: moneyValueToString(data.payoutReward.value),
        }),
      );
    } else {
      $toast.error(data.payoutReward.errorCode + ": " + data.payoutReward.msg);
    }
  });
};

const depositQuery = graphql(`
  query getDeposits($filters: [DepositFilter!]!) {
    deposits(filters: $filters) {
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
</script>
