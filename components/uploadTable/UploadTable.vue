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
              <ClientOnly>
                <v-btn
                  v-if="!upload.deposit"
                  :icon="mdiLink"
                  variant="flat"
                  @click="
                    () =>
                      openDialog(
                        upload.document.lectures.map((lec) => lec.id),
                        upload.id,
                        upload.tag ?? ''
                      )
                  "
                />
                <v-btn
                  v-else-if="!$useCart.hasDeposit(upload.deposit.id)"
                  :icon="mdiCart"
                  variant="flat"
                  @click="
                    //@ts-ignore
                    () => $useCart.addDocument(upload.deposit.id)
                  "
                />
                <v-btn
                  v-else
                  :icon="mdiCartRemove"
                  variant="flat"
                  @click="
                    //@ts-ignore
                    () => $useCart.removeDeposit(upload.deposit.id)
                  "
                />
              </ClientOnly>
            </div>
          </td>
        </tr>
      </tbody>
    </v-table>
    <v-dialog v-model="dialogProps.isOpen">
      <v-card>
        <deposit-selector
          :initial-tag-filter="dialogProps.tagFilter"
          :lecture-ids="dialogProps.lectureIds"
          @select="
            (depositId) => addDepositToDocument(dialogProps.uploadId, depositId)
          "
        />
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { useNuxtApp, useState } from "#app";
import { mdiCart, mdiCartRemove, mdiEye, mdiLink, mdiLinkOff } from "@mdi/js";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { computed, ref, watch } from "vue";
import DepositSelector from "~/components/depositSelector/DepositSelector.vue";
import { graphql } from "~/model/generated";
import {
  getCombinedNameString,
  moneyValueToString,
} from "~/utils/DataParsingService";
import { DocumentTypeToIcon } from "~/utils/DocumentType";
import { UploadStateToIcon } from "~/utils/UploadState";
import { Permission } from "~/model/generated/graphql";

const props = defineProps({
  disableFilter: Boolean,
  disableUpdate: Boolean,
});

const { $toast, $t: $translate } = useNuxtApp();

const uploadFilter = ref<string>("");
const { result, refetch } = useQuery(
  graphql(`
    query uploads($tagString: String) {
      uploads(
        filters: [
          { tag: $tagString }
          { document: { documentType: [ORAL_EXAM, ORAL_REEXAM] } }
        ]
      ) {
        results {
          id
          tag
          created
          state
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
const { mutate } = useMutation(
  graphql(`
    mutation setDocumentDeposit($uploadId: UploadId!, $depositId: DepositId!) {
      updateUploadDeposit(uploadId: $uploadId, depositId: $depositId) {
        __typename
        ... on Error {
          errorCode
          msg
        }
        ... on DocumentUpload {
          tag
          deposit {
            id
            tag
          }
        }
      }
    }
  `)
);

const dialogProps = useState<{
  isOpen: boolean;
  lectureIds: string[];
  tagFilter?: string;
  uploadId: string;
}>(() => {
  return { isOpen: false, lectureIds: [""], tagFilter: "", uploadId: "" };
});
const openDialog = (
  lectureIds: string[],
  uploadId: string,
  tagString?: string
) => {
  dialogProps.value = {
    isOpen: true,
    lectureIds,
    tagFilter: tagString,
    uploadId,
  };
};
const addDepositToDocument = (uploadId: string, depositId: string) => {
  mutate({ uploadId, depositId })
    .then((data) => {
      dialogProps.value.isOpen = false;

      useCatchError(data, (updateData) => {
        const mutateResult = updateData.updateUploadDeposit;

        if (mutateResult.__typename !== "DocumentUpload") {
          throw new Error(mutateResult.errorCode + ": " + mutateResult.msg);
        }
        refetch();
        $toast.success(
          $translate("depositReturn.addUploadToDepositToastMessage", {
            uploadTag: mutateResult.tag,
            depositTag: mutateResult.deposit?.tag,
          })
        );
      });
    })
    .catch((err) => $toast.error(err));
};
</script>
