<template>
  <v-container>
    <v-row>
      <v-col md="4" sm="6" cols="12">
        <DateForm
          :label="$t(`examAdministration.created`)"
          :date="DateTime.fromISO(request.created)"
          type="datetime"
          variant="outlined"
          disabled />
      </v-col>
      <v-col md="4" sm="6" cols="12">
        <DateForm :date="DateTime.fromISO(request.document.date)" pickable @update:iso="updateDocumentData({ date: $event })"/>
      </v-col>
      <v-col md="4" sm="12" cols="12">
        <SemesterForm :semester="(request.document.semester as Semester)" variant="outlined" @update="updateDocumentData({ semester: $event })" />
      </v-col>
      <v-col md="6" cols="12">
        <ExaminerSelection 
          :ids="ref(request.document.examiners.map((ex) => ex.id))" 
          :examiners="examiners" 
          variant="outlined" 
          @update:model-value="updateDocumentData({ examinerIds: $event })"
        />
      </v-col>
      <v-col md="6" cols="12">
        <LectureSelection 
          :ids="ref(request.document.lectures.map((lec) => lec.id))" s
          :lectures="lectures" 
          variant="outlined" 
          @update:model-value="updateDocumentData({ lectureIds: $event })"
        />
      </v-col>
      <v-col md="4" cols="12">
        <DocumentTypeSelect :type="DocumentType.WrittenExam" @update="updateDocumentData({ type: $event })" />
      </v-col>
      <v-col md="8" cols="12">
        <v-file-input
          :label="$t(`examAdministration.fileUpload`)"
          variant="outlined"
          prepend-icon=""
          :prepend-inner-icon="mdiPaperclip"
          @update:model-value="$examRequests.uploadDocument(request, $event[0])"
        >
          <template #append-inner v-if="request.document.file">
            <v-btn 
              variant="flat"
              @click.stop="downloadDocument(request.document.file, `squeak_exam_${request.document.id}`)"
            >
              <v-icon :icon="mdiDownload" />
            </v-btn>
          </template>
        </v-file-input>
      </v-col>
      <v-col cols="12">
        <v-checkbox
          :label="$t(`exmaAdministration.public`)"
          v-model="docPublic"
          @update:model-value="updateDocumentData({ public: $event })"
          :disabled="!request.document.file || !$examiners.hasValidated(request.document.examiners) || !$lectures.hasValidated(request.document.lectures)"
        />
      </v-col>
      <v-col cols="12">
        <v-checkbox
          :label="$t(`exmaAdministration.downloadable`)"
          v-model="docDownloadable"
          @update:model-value="updateDocumentData({ downloadable: $event })"
        />
      </v-col>
      <v-col cols="12">
        <CommentForm
          :label="$t(`examAdministration.internalComment`)"
          :comment="request.document.internalComment"
          @update="updateDocumentData({ internalComment: { value: $event} })"
        />
      </v-col>
      <v-col cols="12">
        <CommentForm
          :label="$t(`examAdministration.publicComment`)"
          :comment="request.document.publicComment"
          @update="updateDocumentData({ publicComment: { value: $event} })"
        />
      </v-col>
    </v-row>
  </v-container>
  <v-container>
    <v-btn-group style="min-width: max-content">
      <v-btn 
        style="min-width: max-content"
        color="primary"
        :text="$t(`examAdministration.stateChange.${primaryOptionRequestState(request.state)}`)"
        @click="() => updateRequestState(primaryOptionRequestState(request.state))"
      />
      <v-btn color="primary" variant="tonal" style="min-width: max-content">
        <v-icon :icon="mdiChevronDown"></v-icon>

        <v-menu activator="parent">
          <v-list>
            <template
              v-for="state in Object.values(RequestState).filter(s => s !== RequestState.New)"
            >
            <v-list-item
              v-if="validOtherOptionRequestState(request.state, state)"
              @click="() => updateRequestState(state)"
            >
              {{
                $t(
                  `examAdministration.stateChange.${state}`,
                )
              }}
            </v-list-item>
            </template>
          </v-list>
        </v-menu>
      </v-btn>
    </v-btn-group>
  </v-container>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { type ExamRequestPart, useExamRequests } from "@/stores/examRequests";
import { mdiChevronDown, mdiDownload, mdiPaperclip } from "@mdi/js";
import { RequestState, type Examiner, type DocumentUpdateInput, DocumentType } from "@/model/generated/graphql";
import ExaminerSelection from "@/components/form/ExaminerSelection.vue";
import { type LecturePart } from "@/stores/lectures";
import LectureSelection from "@/components/form/LectureSelection.vue";
import { updateDocumentDataMutation } from "@/utils/DocumentData";
import DocumentTypeSelect from "@/components/form/DocumentTypeSelect.vue";
import DateForm from "@/components/form/DateForm.vue";
import { DateTime } from "luxon";
import SemesterForm from "@/components/form/SemesterForm.vue";
import type { Semester } from "@/utils/Semester";
import { downloadDocument } from "@/utils/ViewDocument";
import { useLectures } from "@/stores/lectures"; 
import { useExaminers } from "@/stores/examiners"; 
import CommentForm from "@/components/form/CommentForm.vue";

const props = defineProps<{
  request: ExamRequestPart;
  lectures: LecturePart[],
  examiners: Examiner[],
}>();

const docPublic = ref(props.request.document.public);
const docDownloadable = ref(props.request.document.downloadable);

const $examRequests = useExamRequests();
const $examiners = useExaminers();
const $lectures = useLectures();

const primaryOptionRequestState = (current: RequestState) => {
  switch (current) {
    case RequestState.New: return RequestState.Requested;
    case RequestState.Requested: return RequestState.Todo;
    case RequestState.Todo: return RequestState.Done;
    case RequestState.Rejected: return RequestState.Todo;
    case RequestState.Done: return RequestState.Todo;
  }
}

const validOtherOptionRequestState = (current: RequestState, next: RequestState) => {
  switch (current) {
    case RequestState.New: return true;
    case RequestState.Requested: return [RequestState.Rejected, RequestState.Todo, RequestState.Done].includes(next);
    case RequestState.Todo: return [RequestState.Requested, RequestState.Rejected, RequestState.Done].includes(next);
    case RequestState.Rejected: return [RequestState.Requested, RequestState.Todo].includes(next);
    case RequestState.Done: return [RequestState.Requested, RequestState.Todo].includes(next);
  }
}

const updateDocumentData = (documentData: DocumentUpdateInput) => $examRequests.updateDocument(
  props.request.document.id,
  documentData
);

const updateRequestState = (state: RequestState) => {
  $examRequests.updateState(props.request.id, state)
}
</script>
