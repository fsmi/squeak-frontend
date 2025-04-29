<template>
  <v-btn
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
  />
  <v-text-field
    v-model="uploadFilter"
    :label="$t('depositReturn.filterLabel')"
  />
  <Accounting />
  <v-list>
    <v-list-item
      v-for="upload in uploads"
      :key="upload.id"
      class="rounded-lg mb-1"
    >
      <v-list-item-title>
        <upload-state-icon :upload-state="upload.state" />
        {{ upload.tag ?? upload.deposit?.tag }}
        <v-chip density="compact">
          {{ toCustomLocaleDateString(new Date(upload.created)) }}
        </v-chip>

        <v-chip v-if="upload.deposit" density="compact">
          <v-icon :icon="mdiLink" />
          {{ moneyValueToString(upload.deposit.value) }}
        </v-chip>
      </v-list-item-title>
      <v-list-item-subtitle class="text-wrap">
        <document-type-icon :document-type="upload.document.type" />
        {{ getCombinedNameString(upload.document.lectures) }}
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
  </v-list>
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
import { mdiCashPlus, mdiCashRefund, mdiEye, mdiLink } from "@mdi/js";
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
import Accounting from "../accounting/Accounting.vue";
import { useAccounting } from "@/stores/accounting";
import { useViewDocument } from "@/utils/ViewDocument";

const { $transactions, $accounting } = useStores();
const $toast = useToasts();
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
  { tagString: uploadFilter.value },
);

watch(uploadFilter, () => refetch({ tagString: uploadFilter.value }));
const uploads = computed(() => result.value?.uploads.results || []);
const dialogProps = ref<{
  isOpen: boolean;
  lectureIds?: string[];
  tagFilter?: string;
}>({ isOpen: false });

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
</script>
