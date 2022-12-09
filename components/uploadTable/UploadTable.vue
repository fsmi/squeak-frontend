<template>
  <div>
    <v-text-field v-model="uploadFilter" label="Upload Filter" />
    <v-table>
      <thead>
        <tr>
          <th class="text-left">#</th>
          <th class="text-left">Bezeichner</th>
          <th class="text-left">Prüfung</th>
          <th class="text-left">Datum</th>
          <th class="text-left">Status</th>
          <th class="text-left">Pfandeintrag</th>
          <th />
        </tr>
      </thead>
      <tbody>
        <tr v-for="(upload, index) in uploads" :key="upload.id">
          <td>{{ ++index }}</td>
          <td>{{ upload.tag }}</td>
          <td>
            <v-icon :icon="DocumentTypeToIcon[upload.document.type]" />
            {{
              upload.document.lectures.map((lec) => lec.displayName).join(", ")
            }}
          </td>
          <td>{{ new Date(upload.created).toLocaleDateString() }}</td>
          <td>
            <v-icon :icon="stateToIcon[upload.state]" />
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
                :icon="mdiEye"
                :href="upload.document.file"
                variant="flat"
              />
              <v-btn
                v-if="!upload.deposit"
                :icon="mdiLink"
                variant="flat"
                @click="
                  () =>
                    openDialog(
                      upload.tag,
                      upload.document.lectures.map((lec) => lec.id),
                      upload.id
                    )
                "
              />
              <v-btn
                v-else-if="!cart.hasDeposit(upload.deposit.id)"
                :icon="mdiCart"
                variant="flat"
                @click="() => addDocToCart(upload.deposit.id)"
              />
              <v-btn
                v-else
                :icon="mdiCartRemove"
                variant="flat"
                @click="() => cart.removeDeposit(upload.deposit.id)"
              />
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

<script lang="ts" setup>
import { useNuxtApp, useState } from "#app";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { computed, ref, watch } from "vue";
import {
  mdiEye,
  mdiLink,
  mdiLinkOff,
  mdiUpdate,
  mdiClose,
  mdiCheck,
  mdiCart,
  mdiCartRemove,
} from "@mdi/js";
import { UploadState } from "~/models/UploadState";
import { DocumentTypeToIcon } from "~/models/DocumentType";
import { useCart } from "~/services/globalStateService";
import DepositSelector from "~/components/depositSelector/DepositSelector.vue";
import { moneyValueToString } from "~/services/moneyService";
import { graphql } from "~/gql/generated";

const stateToIcon: { [key in UploadState]: string } = {
  [UploadState.PENDING]: mdiUpdate,
  [UploadState.APPROVED]: mdiCheck,
  [UploadState.REJECTED]: mdiClose,
};
const cart = useCart();
function addDocToCart(depositId: string) {
  if (!cart.hasDeposit(depositId)) {
    cart.addDeposit(depositId);
  }
}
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
      updateUploadDeposit(id: $uploadId, deposit: $depositId) {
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

const { $toast } = useNuxtApp();
const dialogProps = useState(() => {
  return { isOpen: false, lectureIds: [""], tagFilter: "", uploadId: "" };
});
const openDialog = (
  tagString: string,
  lectureIds: string[],
  uploadId: string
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
      const mutateReult = data.data.updateUploadDeposit;
      if (data.data.updateUploadDeposit.__typename !== "DocumentUpload") {
        throw new Error(mutateReult.errorCode + ": " + mutateReult.msg);
      }
      refetch();
      $toast.success(
        "Added Deposit" +
          mutateReult.deposit.tag +
          " to Upload " +
          mutateReult.tag
      );
    })
    .catch((err) => $toast.error(err));
};
</script>
