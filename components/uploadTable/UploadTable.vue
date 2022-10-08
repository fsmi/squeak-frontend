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
        <tr v-for="(upload, index) in result.uploads.results" :key="upload.id">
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
              {{ (upload.deposit.value / 100000).toLocaleString() }}€
            </v-chip>
          </td>
          <td>
            <v-btn :icon="mdiEye" :href="upload.document.file" />
            <v-btn
              v-if="!!upload.deposit"
              :icon="mdiCart"
              @click="() => addDocToCart(upload.id)"
              :disabled="depositSelection.includes(upload.id)"
            />
            <v-btn
              v-if="!upload.deposit"
              :icon="mdiLink"
              @click="
                () =>
                  openDialog(
                    upload.tag,
                    upload.document.lectures.map((lec) => lec.id),
                    upload.id
                  )
              "
            />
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
import gql from "graphql-tag";
import { ref } from "vue";
import { watch } from "@vue/runtime-core";
import {
  mdiEye,
  mdiLink,
  mdiLinkOff,
  mdiUpdate,
  mdiClose,
  mdiCheck,
  mdiCart,
} from "@mdi/js";
import { UploadState } from "~/models/UploadState";
import { DocumentTypeToIcon } from "~/models/DocumentType";
import { useDepositSelection } from "~/services/globalStateService";
import DepositSelector from "~/components/depositSelector/DepositSelector.vue";

const stateToIcon: { [key in UploadState]: string } = {
  [UploadState.PENDING]: mdiUpdate,
  [UploadState.APPROVED]: mdiCheck,
  [UploadState.REJECTED]: mdiClose,
};
const depositSelection = useDepositSelection();
function addDocToCart(uploadId: string) {
  if (!depositSelection.value.includes(uploadId)) {
    depositSelection.value.push(uploadId);
  }
}
const uploadFilter = ref<string>("");
const { result, refetch } = useQuery(
  gql`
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
  `,
  { tagString: uploadFilter.value }
);

watch(uploadFilter, () => refetch({ tagString: uploadFilter.value }));

const { mutate } = useMutation(gql`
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
          tag
        }
      }
    }
  }
`);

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
    lectureIds: lectureIds,
    tagFilter: tagString,
    uploadId: uploadId,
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
