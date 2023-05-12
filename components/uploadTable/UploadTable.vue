<template>
  <div>
    <v-text-field
      v-model="uploadFilter"
      :label="$t('depositReturn.filterLabel')"
      :disabled="$hasPermission(Permission.QueryDocumentsById)"
    />
    <v-table>
      <thead>
        <tr>
          <th>{{ $t("depositReturn.uploadTable.enumerationColumnLabel") }}</th>
          <th>{{ $t("depositReturn.uploadTable.tagColumnLabel") }}</th>
          <th>{{ $t("depositReturn.uploadTable.lectureColumnLabel") }}</th>
          <th>{{ $t("depositReturn.uploadTable.uploadDateColumnLabel") }}</th>
          <th>{{ $t("depositReturn.uploadTable.stateColumnLabel") }}</th>
          <th>{{ $t("depositReturn.uploadTable.depositColumnLabel") }}</th>
          <th />
        </tr>
      </thead>
      <tbody>
        <tr v-for="(upload, index) in uploads" :key="upload.id">
          <td>{{ index + 1 }}</td>
          <td>{{ upload.tag }}</td>
          <td>
            <v-icon :icon="DocumentTypeToIcon[upload.document.type]" />
            {{ getCombinedNameString(upload.document.lectures) }}
          </td>
          <td>{{ new Date(upload.created).toLocaleDateString() }}</td>
          <td>
            <v-icon :icon="UploadStateToIcon[upload.state]" />
          </td>
          <td>
            <v-icon :icon="!!upload.deposit ? mdiLink : mdiLinkOff" />
            <v-chip v-if="upload.deposit">
              {{ moneyValueToString(upload.deposit.value) }}
            </v-chip>
          </td>
          <td>
            <div style="display: flex; gap: 0.25em">
              <v-btn
                v-if="upload.document.file"
                :icon="mdiEye"
                :href="upload.document.file"
                variant="flat"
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
                          uploadId: upload.id,
                        };
                        //@ts-ignore
                        return $refs.selectDepositDialog
                          .open()
                          .then((depositId:string) =>
                            returnDeposit(depositId, upload.id)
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
            </div>
          </td>
        </tr>
      </tbody>
    </v-table>
    <await-dialog
      ref="selectDepositDialog"
      v-slot="{ resolve }"
      v-model="dialogProps.isOpen"
    >
      <v-card>
        <deposit-selector
          :initial-tag-filter="dialogProps.tagFilter"
          :lecture-ids="dialogProps.lectureIds"
          @select="(depositId) => resolve(depositId)"
        />
      </v-card>
    </await-dialog>
  </div>
</template>

<script setup lang="ts">
import { useNuxtApp, useState } from "#app";
import {
  mdiCashPlus,
  mdiCashRefund,
  mdiEye,
  mdiLink,
  mdiLinkOff,
} from "@mdi/js";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import AwaitDialog from "~/components/core/awaitDialog.vue";
import DepositSelector from "~/components/depositSelector/DepositSelector.vue";
import { graphql } from "~/model/generated";
import { Permission } from "~/model/generated/graphql";
import {
  getCombinedIds,
  getCombinedNameString,
  moneyValueToString,
} from "~/utils/DataParsingService";
import { DocumentTypeToIcon } from "~/utils/DocumentType";
import { UploadStateToIcon } from "~/utils/UploadState";

const { $toast, $transactions } = useNuxtApp();
const { t } = useI18n();
const uploadFilter = ref<string>("");
const { result, refetch } = useQuery(
  graphql(`
    query uploads($tagString: String) {
      uploads(
        filters: [
          { tag: $tagString }
          { document: { documentType: [ORAL_EXAM, ORAL_REEXAM] } }
          { rewardAvailable: true, depositAvailable: true }
        ]
      ) {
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
  `),
  { tagString: uploadFilter.value }
);

watch(uploadFilter, () => refetch({ tagString: uploadFilter.value }));
const uploads = computed(() => result.value?.uploads.results || []);
const dialogProps = useState<{
  isOpen: boolean;
  lectureIds: string[];
  tagFilter?: string;
  uploadId: string;
}>(() => {
  return { isOpen: false, lectureIds: [""], tagFilter: "", uploadId: "" };
});

const { mutate: mutateReturnDeposit } = useMutation(
  graphql(`
    mutation returnDeposit(
      $accountingPositionId: AccountingPositionId!
      $depositId: DepositId!
      $force: Boolean!
      $uploadId: UploadId
    ) {
      returnDeposit(
        accountingPositionId: $accountingPositionId
        depositId: $depositId
        force: $force
        uploadId: $uploadId
      ) {
        __typename
        ... on Transaction {
          associatedTag
          id
          lectures {
            displayName
          }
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
  `)
);
const returnDeposit = (depositId: string, uploadId: string) => {
  //TODO fetch accountingPositionId from cookie after #14
  mutateReturnDeposit({
    depositId,
    uploadId,
    force: false,
    accountingPositionId: "8411a841-4006-493a-a82a-ac4d45564781",
  }).then((result) =>
    useCatchError(result, (data) => {
      if (data.returnDeposit.__typename === "Transaction") {
        $transactions.addTransaction(data.returnDeposit);
        refetch();
        $toast.success(
          t("depositReturn.returnedUploadToastMessage", {
            lectures: getCombinedNameString(data.returnDeposit.lectures),
            value: moneyValueToString(data.returnDeposit.value),
          })
        );
      } else {
        $toast.error(
          data.returnDeposit.errorCode + ": " + data.returnDeposit.msg
        );
      }
    })
  );
};

const { mutate: mutatePayoutReward } = useMutation(
  graphql(`
    mutation payoutReward(
      $accountingPositionId: AccountingPositionId!
      $uploadId: UploadId!
      $force: Boolean!
    ) {
      payoutReward(
        accountingPositionId: $accountingPositionId
        uploadId: $uploadId
        force: $force
      ) {
        __typename
        ... on Transaction {
          associatedTag
          id
          lectures {
            displayName
          }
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
  `)
);
const payoutReward = (uploadId: string) => {
  //TODO fetch accountingPositionId from cookie after #14
  mutatePayoutReward({
    uploadId,
    force: false,
    accountingPositionId: "8411a841-4006-493a-a82a-ac4d45564781",
  }).then((result) =>
    useCatchError(result, (data) => {
      if (data.payoutReward.__typename === "Transaction") {
        $transactions.addTransaction(data.payoutReward);
        refetch();
        $toast.success(
          t("depositReturn.payedOutRewardToastMessage", {
            lectures: getCombinedNameString(data.payoutReward.lectures),
            value: moneyValueToString(data.payoutReward.value),
          })
        );
      } else {
        $toast.error(
          data.payoutReward.errorCode + ": " + data.payoutReward.msg
        );
      }
    })
  );
};
</script>
