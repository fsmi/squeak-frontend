import { graphql } from "@/model/generated";
import type { ExamRequest, ExamRequestFilter, RequestState, DocumentInput } from "@/model/generated/graphql";
import { useMutation, useQueryV } from "@/utils/Apollo";
import type { DeepPick } from "@/utils/DeepPick";
import { useCatchError } from "@/utils/ResultWrapper";
import { defineStore } from "pinia";
import { ref } from "vue";
import { useToasts } from "./toasts";
import { $t } from "@/i18n";

export type ExamRequestPart = DeepPick<ExamRequest,
  | 'created'
  | 'state'
  | 'id'
  | 'document.id'
  | 'document.semester'
  | 'document.downloadable'
  | 'document.date'
  | 'document.type'
  | 'document.faculty.id'
  | 'document.faculty.displayName'
  | 'document.lectures.id'
  | 'document.lectures.displayName'
  | 'document.examiners.id'
  | 'document.examiners.displayName'
  | 'document.file'
  | 'document.originalFile'
>

const queryDoc = graphql(`
query getExamRequests($filters: [ExamRequestFilter!]!, $cursor: Cursor, $count: Int) {
  examRequests(filters: $filters, cursor: $cursor, count: $count) {
    cursor
    totalAvailable
    results {
      id
      state
      created
      document {
        id
        semester
        downloadable
        date
        type
        faculty {
          id
          displayName
        }
        lectures {
          id
          displayName
        }
        examiners {
          id
          displayName
        }
        file
        originalFile
      }
    }
  }
}
`);

const createMutation = useMutation(graphql(`
mutation createExamRequest($state: RequestState!, $data: DocumentInput!) {
  createExamRequest(state: $state, data: $data, file: null) {
    __typename
    ... on ExamRequest {
      id
      state
      created
      document {
        id
        semester
        downloadable
        date
        type
        faculty {
          id
          displayName
        }
        lectures {
          id
          displayName
        }
        examiners {
          id
          displayName
        }
        file
        originalFile
      }
    }
    ... on  InvalidIdError {
      errorCode
    }
    ... on FileTooLargeError {
      errorCode
      msg
      maximumFileSize
    }
    ... on MetadataError {
      errorCode
      msg
    }
    ... on GeneralError {
      errorCode
      msg
    }
    ...on Error {
      errorCode
      msg
    }
  }
}
`));

const updateStateMutation = useMutation(graphql(`
mutation updateExamRequestState($requestId: RequestId!, $state: RequestState!) {
  updateExamRequestState(requestId: $requestId, state: $state) {
    __typename
    ... on ExamRequest {
      id
      state
      created
      document {
        id
        semester
        downloadable
        date
        type
        faculty {
          id
          displayName
        }
        lectures {
          id
          displayName
        }
        examiners {
          id
          displayName
        }
        file
        originalFile
      }
    }
    ... on  InvalidIdError {
      errorCode
    }
    ... on FileTooLargeError {
      errorCode
      msg
      maximumFileSize
    }
    ... on MetadataError {
      errorCode
      msg
    }
    ... on GeneralError {
      errorCode
      msg
    }
    ...on Error {
      errorCode
      msg
    }
  }
}
`))

export const useExamRequests = (
  filters: ExamRequestFilter[] = [],
  cursor: unknown = null,
  count: number = 10
) => defineStore({
  id: 'examRequests',
  state: () => {
    const data = ref<ExamRequestPart[]>([]);
    const query = useQueryV(queryDoc, { filters, cursor, count })
    query.onResult((result) => {
      if (result.data) {
        data.value = [...result.data.examRequests.results]
      }
    })
    query.start();
    return {
      data,
      refetch: (
        filters: ExamRequestFilter[] = [],
        cursor: unknown = null,
        count: number = 10
      ) => query.refetch({ filters, cursor, count})
    }
  },
  actions: {
    async create(state: RequestState, data: DocumentInput) {
      const result = await createMutation.mutate({ state, data });
      useCatchError(result, (data) => {
        const resultData = data.createExamRequest;
        
        if (resultData.__typename === 'ExamRequest') {
          this.data = [...this.data, resultData]
          useToasts().success(
            $t("exams.requests.requestCreatedToastMessage")
          )
        } else {
          useToasts().error(`${resultData.errorCode} - ${resultData.msg}`)
        }
      })
    },
    async updateState(requestId: ExamRequest['id'], state: RequestState) {
      const result = await updateStateMutation.mutate({ requestId, state });
      useCatchError(result, (data) => {
        const resultData = data.updateExamRequestState;
        
        if (resultData.__typename === 'ExamRequest') {
          const index = this.data.findIndex((s) => s.id === resultData.id);
          if (index === -1) {
            this.refetch();
          } else {
            this.data[index].state = state;
          }

          useToasts().success(
            $t("exams.requests.requestUpdatedToastMessage")
          )
          useToasts().success(
            $t("exams.requests.requestCreatedToastMessage")
          )
        } else {
          useToasts().error(`${resultData.errorCode} - ${resultData.msg}`)
        }
      })
    }
  }
})()