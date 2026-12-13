<template>
  <v-container>
    <v-row>
      <v-col md="4" sm="6" cols="12">
        <DateForm
          :date="DateTime.fromISO(model.created)"
          :label="$t(`examAdministration.created.label`)"
          :tooltip="$t(`examAdministration.created.tooltip`)"
          hide-details="auto"
          type="datetime"
          variant="outlined"
        />
      </v-col>
      <v-col md="4" sm="6" cols="12">
        <DateForm
          :date="DateTime.fromISO(model.document.date)"
          :label="$t(`examAdministration.examDate.label`)"
          :tooltip="$t(`examAdministration.examDate.tooltip`)"
          hide-details="auto"
          @update:iso="updateDocumentData({ date: $event })"
        />
      </v-col>
      <v-col md="4" sm="12" cols="12">
        <SemesterForm
          v-if="isSemester(model.document.semester)"
          :semester="model.document.semester"
          variant="outlined"
          hide-details="auto"
          @update:model-value="updateDocumentData({ semester: $event })"
        />
      </v-col>
      <v-col md="6" cols="12">
        <ExaminerSelection
          v-model="examinerIds"
          variant="outlined"
          hide-details="auto"
          @update:examiners="
            updateDocumentData({
              examinerIds: ($event ?? []).map(({ id }) => id),
            })
          "
        />
      </v-col>
      <v-col md="6" cols="12">
        <LectureSelection
          v-model="lectureIds"
          variant="outlined"
          create-unvalidated
          hide-details="auto"
          @update:lectures="
            updateDocumentData({
              lectureIds: ($event ?? []).map(({ id }) => id),
            })
          "
        />
      </v-col>
      <v-col cols="4">
        <CheckboxForm
          v-model="docDownloadable"
          :label="$t(`examAdministration.downloadable.label`)"
          :tooltip="$t(`examAdministration.downloadable.tooltip`)"
          hide-details="auto"
          @update:model-value="updateDocumentData({ downloadable: $event })"
        />
      </v-col>
      <v-col cols="4">
        <ChangeDocumentTypeDialog
          :from-document-type="model.document.type"
          :current-metadata="metadata"
          @on:abort="docType = $event"
          @on:submit="
            (type, metadata) => {
              updateDocumentData({
                type,
                metadata: metadata.map((m) => ({
                  key: m.key,
                  value: metadataToInput(m),
                })),
                // Adding the solutionType allows to correctly change the documentType and solutionType
                writtenExamData: { solutionType: docSolution },
              });
            }
          "
        >
          <template #activator="{ activate }">
            <DocumentTypeSelect
              v-if="docType"
              v-model="docType"
              :items="[DocumentType.WrittenExam, DocumentType.WrittenMock]"
              hide-details="auto"
              @update:model-value="
                (type) => {
                  if (type !== model.document.type) {
                    activate(type);
                  }
                }
              "
            />
          </template>
        </ChangeDocumentTypeDialog>
      </v-col>
      <v-col cols="4">
        <LanguageForm
          :language="
            fromAPILanguageCodes(model.document.languages as LanguageCodes[])
          "
          variant="outlined"
          hide-details
          @update:model-value="
            updateDocumentData({ languages: toAPILanguageCodes($event) })
          "
        />
      </v-col>
      <v-col cols="4">
        <CheckboxForm
          v-model="docPublic"
          :label="$t(`examAdministration.public.label`)"
          :tooltip="
            $t(
              docPublicDisabled
                ? `examAdministration.public.disabled`
                : `examAdministration.public.tooltip`,
            )
          "
          :disabled="docPublicDisabled"
          hide-details="auto"
          @update:model-value="updateDocumentData({ public: $event })"
        />
      </v-col>
      <v-col cols="8">
        <FileUpload
          :tooltip="$t(`examAdministration.fileUpload.tooltip`)"
          :label="model.document.file ? model.document.id : undefined"
          :download="
            !!model.document.file || model.document.originalFile
              ? () => useViewDocument(model.document.file!!)
              : undefined
          "
          :accepted-mimes="['application/pdf']"
          hide-details="auto"
          @update:upload="$examRequests.uploadDocument(model, $event)"
        />
      </v-col>
      <v-col cols="6">
        <DocumentRatingSelect
          :rating="model.document.rating"
          hide-details="auto"
          @update:model-value="updateDocumentData({ rating: $event })"
        />
      </v-col>
      <v-col cols="6">
        <SolutionTypeSelect
          :solution="docSolution"
          hide-details="auto"
          @update:model-value="
            updateDocumentData({
              writtenExamData: { solutionType: $event },
              // Adding the docType allows to correctly change the documentType and solutionType
              type: docType,
            })
          "
        />
      </v-col>
      <v-col cols="12">
        <CommentForm
          v-if="$auth[Permission.AccessInternalDocumentData]"
          :label="$t(`examAdministration.internalComment.label`)"
          :tooltip="$t(`examAdministration.internalComment.tooltip`)"
          :comment="model.document.internalComment"
          hide-details="auto"
          @update:model-value="
            updateDocumentData({ internalComment: { value: $event } })
          "
        />
      </v-col>
      <v-col cols="12">
        <CommentForm
          :label="$t(`examAdministration.publicComment.label`)"
          :tooltip="$t(`examAdministration.publicComment.tooltip`)"
          :comment="model.document.publicComment"
          hide-details="auto"
          @update:model-value="
            updateDocumentData({ publicComment: { value: $event } })
          "
        />
      </v-col>
    </v-row>
  </v-container>
  <v-container
    v-if="($metadata.metadata(model.document.type) ?? []).length > 0"
  >
    <v-row>
      <v-col class="font-weight-bold text-h6">{{
        $t("documentSelection.documentDetail.metadataTitle")
      }}</v-col>
      <v-col class="ma-0 pa-0" cols="12">
        <MetadataAdministration
          :metadata="metadata"
          :type="model!.document.type"
          @update="updateDocumentData({ metadata: $event })"
        />
      </v-col>
    </v-row>
  </v-container>
  <v-container>
    <v-row>
      <v-col v-if="$auth[Permission.UpdateExamRequests]">
        <v-btn-group style="min-width: max-content">
          <v-btn
            style="min-width: max-content"
            color="primary"
            :text="$t(primaryOptionRequestTextId)"
            :disabled="
              [RequestState.Done, RequestState.Rejected].includes(model.state)
            "
            @click="
              () => {
                const state = primaryOptionRequestState;
                updateRequestState(state);
                if (state !== RequestState.Done && model.document.public) {
                  updateDocumentData({ public: false });
                  docPublic = false;
                  model.state = state;
                }
              }
            "
          >
            {{
              $t("requestState.action", {
                action: $t(
                  RequestStateToLocalizationId[primaryOptionRequestState],
                ),
              })
            }}
          </v-btn>
          <v-divider
            vertical
            color="on-primary"
            class="border-opacity-25"
            :thickness="1"
            style="z-index: 1"
          ></v-divider>
          <v-btn
            color="primary"
            variant="flat"
            style="min-width: max-content"
            :disabled="model.state == RequestState.New"
          >
            <v-icon :icon="mdiChevronDown" />

            <v-menu activator="parent">
              <v-list prepend-gap="8px">
                <template
                  v-for="state in Object.values(RequestState)"
                  :key="state"
                >
                  <v-list-item
                    v-if="validPreviousRequestState(model.state, state)"
                    @click="
                      () => {
                        useDialog().show({
                          message: $t(
                            'examAdministration.revertExamState.message',
                            {
                              state: $t(RequestStateToLocalizationId[state]),
                            },
                          ),
                          abortLabel: $t(
                            'examAdministration.revertExamState.abort',
                          ),
                          confirmLabel: $t('requestState.action', {
                            action: $t(RequestStateToLocalizationId[state]),
                          }),
                          callbackFn: () => {
                            updateRequestState(state);
                            if (state !== RequestState.Done && docPublic) {
                              updateDocumentData({ public: false });
                              docPublic = false;
                              model.state = state;
                            }
                          },
                        });
                      }
                    "
                  >
                    <template #prepend>
                      <v-icon :icon="mdiUndo" size="20" />
                    </template>
                    {{
                      $t("requestState.action", {
                        action: $t(RequestStateToLocalizationId[state]),
                      })
                    }}
                  </v-list-item>
                  <v-list-item
                    v-if="validOtherOptionNextRequestState(model.state, state)"
                    @click="
                      () => {
                        updateRequestState(state);
                        if (state !== RequestState.Done && docPublic) {
                          updateDocumentData({ public: false });
                          docPublic = false;
                          model.state = state;
                        }
                      }
                    "
                  >
                    <template #prepend>
                      <v-icon :icon="mdiRedo" size="20" />
                    </template>
                    {{
                      $t("requestState.action", {
                        action: $t(RequestStateToLocalizationId[state]),
                      })
                    }}
                  </v-list-item>
                </template>
              </v-list>
            </v-menu>
          </v-btn>
        </v-btn-group>
      </v-col>
      <v-col v-if="$auth[Permission.AccessUserData]">
        <AssignableUser
          :model-value="model.assignedUser?.identifier"
          hide-details="auto"
          variant="outlined"
          :disabled="
            !$auth[Permission.AssignUsers] || model.state === RequestState.Done
          "
          @update:user="updateAssignedUser($event.identifier)"
          @clear="updateAssignedUser(undefined)"
        />
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { ref, watch } from "vue";
import { type ExamRequestPart, useExamRequests } from "@/stores/examRequests";
import { mdiChevronDown, mdiRedo, mdiUndo } from "@mdi/js";
import {
  RequestState,
  type DocumentUpdateInput,
  DocumentType,
  SolutionType,
  type WrittenExam,
  type User,
  Permission,
} from "@/model/generated/graphql";
import ExaminerSelection from "@/components/form/ExaminerSelection.vue";
import LectureSelection from "@/components/form/LectureSelection.vue";
import DocumentTypeSelect from "@/components/form/DocumentTypeSelect.vue";
import SolutionTypeSelect from "@/components/form/SolutionTypeSelect.vue";
import DateForm from "@/components/form/DateForm.vue";
import { DateTime } from "luxon";
import SemesterForm from "@/components/form/SemesterForm.vue";
import { isSemester } from "@/utils/Semester";
import { useViewDocument } from "@/utils/ViewDocument";
import { useLectures } from "@/stores/lectures";
import { useExaminers } from "@/stores/examiners";
import CommentForm from "@/components/form/CommentForm.vue";
import FileUpload from "@/components/form/FileUpload.vue";
import CheckboxForm from "@/components/form/CheckboxForm.vue";
import { computed } from "vue";
import DocumentRatingSelect from "@/components/form/DocumentRatingSelect.vue";
import { RequestStateToLocalizationId } from "@/utils/RequestState";
import { getCombinedIds } from "@/utils/DataParsingService";
import AssignableUser from "../form/AssignableUser.vue";
import { useAuth } from "@/stores/auth";
import {
  validOtherOptionNextRequestState,
  validPreviousRequestState,
} from "@/utils/ExamRequest";
import LanguageForm from "../form/LanguageForm.vue";
import {
  fromAPILanguageCodes,
  type LanguageCodes,
  toAPILanguageCodes,
} from "@/utils/Locale";
import { useQuery } from "@vue/apollo-composable/compat";
import { graphql } from "@/model/generated";
import { useQueryResult } from "@/utils/ResultWrapper";
import { useToasts } from "@/stores/toasts";
import { metadataToInput, parseMetadataPair } from "@/utils/MetadataOperation";
import type { GraphqlResponseType } from "@/utils/Apollo";
import { useMetadata } from "@/stores/metadata";
import ChangeDocumentTypeDialog from "../changeDocumentTypeDialog/ChangeDocumentTypeDialog.vue";
import MetadataAdministration from "../metadataAdministration/MetadataAdministration.vue";
import { useDialog } from "@/stores/dialog";

const props = defineProps<{
  request: ExamRequestPart;
}>();

const model = ref(props.request);

const docPublic = ref(model.value.document.public);
const docDownloadable = ref(model.value.document.downloadable);
const docPublicDisabled = computed(
  () =>
    model.value.state !== RequestState.Done ||
    !(model.value.document.file || model.value.document.originalFile) ||
    !$examiners.allValidated(model.value.document.examiners) ||
    !$lectures.allValidated(model.value.document.lectures),
);
const docType = ref<DocumentType>(model.value.document.type);
const docSolution = ref<SolutionType>(
  (model.value.document as WrittenExam).solution ?? SolutionType.None,
);

const $examRequests = useExamRequests();
const $examiners = useExaminers();
const $lectures = useLectures();
const $auth = useAuth();
const $metadata = useMetadata();

const examinerIds = ref(getCombinedIds(model.value.document.examiners));
const lectureIds = ref(getCombinedIds(model.value.document.lectures));

const calcPrimaryOptionFromState = (state: RequestState) => {
  switch (state) {
    case RequestState.New:
      return RequestState.Requested;
    case RequestState.Requested:
      return RequestState.Todo;
    case RequestState.Todo:
      return RequestState.Done;
    case RequestState.Rejected:
      return RequestState.Rejected;
    default:
      return RequestState.Done;
  }
};

const primaryOptionRequestState = ref(
  calcPrimaryOptionFromState(props.request.state),
);
const primaryOptionRequestTextId = computed(
  () => `${RequestStateToLocalizationId[primaryOptionRequestState.value]}`,
);

// react to external changes of props
watch(props, () => {
  model.value = props.request;
  primaryOptionRequestState.value = calcPrimaryOptionFromState(
    model.value.state,
  );
});

const updateDocumentData = (documentData: DocumentUpdateInput) => {
  $examRequests.updateDocument(model.value.document.id, documentData);
};

const updateRequestState = (state: RequestState) => {
  $examRequests.updateState(model.value.id, state);
};

const updateAssignedUser = (user: User["identifier"] | undefined) => {
  $examRequests.assignUser(model.value.id, user);
};

type MetadataQueryResponse = GraphqlResponseType<
  typeof metadataQuery
>["documentsById"][0];
type MetadataQueryResponseData = MetadataQueryResponse extends infer U
  ? U extends null
    ? never
    : "metadata" extends keyof U
      ? U["metadata"]
      : never
  : never;
const metadataQueryResult = ref<MetadataQueryResponseData>();
const metadataQuery = useQuery(
  graphql(`
    query getMetadataForExamRequestDetail($documentId: DocumentId!) {
      documentsById(ids: [$documentId]) {
        metadata {
          key
          value {
            json
          }
          type
        }
      }
    }
  `),
  { documentId: model.value.document.id },
);

const TAG = "ExamRequestDetail";
useQueryResult(
  metadataQuery,
  (data) => {
    if (data.documentsById.length === 1) {
      info(TAG, `Successfully fetched metadata for upload ${model.value.id}`);
      metadataQueryResult.value = [...data.documentsById[0]!.metadata];
    } else {
      error(TAG, `failed to fetch metadata for upload ${model.value.id}`, {
        err: data,
      });
      useToasts().error(`Failed to fetch document`);
    }
  },
  false,
);
const metadata = computed(() => {
  if (metadataQueryResult.value === undefined) {
    return [];
  }
  return metadataQueryResult.value!.map((result) =>
    parseMetadataPair(
      result,
      $metadata.metadataByKey(model.value.document.type, result.key)!,
    ),
  );
});
</script>
