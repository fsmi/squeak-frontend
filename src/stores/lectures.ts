import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import type { Lecture, LectureUpdateInput } from "@/model/generated/graphql";
import { getTagsFromData } from "@/services/tagService";
import { useMutation, useQuery } from "@/utils/Apollo";
import { useCatchError, useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import { defineStore } from "pinia";
import { ref } from "vue";
import { useAuth } from "./auth";
import { useToasts } from "./toasts";

const TAG = 'LectureStore';

const gqlQuery = graphql(`
  query lectures {
    lectures(validated: null) {
      displayName
      id
      aliases
      comment
      faculty {
        displayName
        id
      }
      validated
    }
  }
`);

const createMutation = useMutation(
  graphql(`
    mutation createLecture($data: LectureInput!, $validated: Boolean!) {
      createLecture(data: $data, validated: $validated) {
        __typename
        ... on Lecture {
          displayName
          id
          aliases
          comment
          faculty {
            displayName
            id
          }
          validated
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);

const deleteMutation = useMutation(
  graphql(`
    mutation deleteLecture($lectureId: LectureId!) {
      deleteLecture(lectureId: $lectureId) {
        __typename
        ... on Lecture {
          displayName
        }
        ... on Error {
          msg
          errorCode
        }
      }
    }
  `),
);

const validateMutation = useMutation(
  graphql(`
    mutation validateLecture($lectureId: LectureId!) {
      validateLecture(lectureId: $lectureId) {
        __typename
        ... on Lecture {
          displayName
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);

const updateMutation = useMutation(
  graphql(`
    mutation updateLecture(
      $lectureId: LectureId!
      $lectureData: LectureUpdateInput!
    ) {
      updateLecture(lectureId: $lectureId, data: $lectureData) {
        __typename
        ... on Lecture {
          displayName
          id
          aliases
          comment
          faculty {
            displayName
            id
          }
          validated
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);

const aliasesMutation = useMutation(
  graphql(`
    mutation updateAliases(
      $lectureId: LectureId!
      $lectureAliases: [String!]!
    ) {
      updateLectureAliases(
        lectureId: $lectureId
        aliases: $lectureAliases
        removeExisting: true
      ) {
        __typename
        ... on Lecture {
          displayName
          id
          aliases
          comment
          faculty {
            id
          }
          validated
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);

export type CreateLecture = {
  data: {
    comment: string;
    facultyId: string;
    name: string;
  };
  validated: boolean;
};
export type LecturePart = Omit<Lecture, "availableRewards">;

export const useLectures = defineStore({
  id: "lectures",
  state: () => {
    const data = ref<LecturePart[]>([]);
    const query = useQuery(gqlQuery);
    useQueryResult(query, (_data) => {
      debug(TAG,'Successfully fetched lectures', { receivedNumberOfLectures: _data.lectures.length })
      data.value = [..._data.lectures];
    })
    query.start();
    useAuth().$subscribe(() => query.refetch());
    return {
      data,
      query,
    };
  },
  actions: {
    refetch() {
      this.query.refetch();
    },
    async update(lectureId: string, lectureData: LectureUpdateInput) {
      useMutationResult(updateMutation, (data) => {
        const resultData = data.updateLecture;

        if (resultData.__typename === "Lecture") {
          const index = this.data.findIndex((s) => s.id === lectureId);
          if (index === -1) {
            this.refetch();
          } else {
            this.data[index] = resultData;
          }

          debug(TAG,`Successfully updated lecture ${lectureId}`, { data: lectureData })
          useToasts().success(
            $t("settings.lectures.lectureUpdateToastMessage", {
              lectureName: resultData.displayName,
            }),
          );
        } else {
          error(TAG,`Update lecture ${lectureId} failed`, { data: lectureData, ...resultData })
          useToasts().error(resultData.errorCode + " - " + resultData.msg);
        }
      });
      await debug(TAG, `Attempting to update lecture ${lectureId}`, lectureData);
      
      updateMutation.mutate({ lectureId, lectureData });
      return updateMutation.loading;
    },
    async delete(lectureId: string) {
      const result = await deleteMutation.mutate({ lectureId });
      useCatchError(result, (data) => {
        const resultData = data.deleteLecture;

        if (resultData.__typename === "Lecture") {
          this.data = this.data.filter((lecture) => lecture.id != lectureId);
          debug(TAG,`Successfully deleted lecture ${lectureId}`)
          useToasts().success(
            $t("settings.lectures.lectureDeletedToastMessage", {
              lectureName: resultData.displayName,
            }),
          );
        } else {
          error(TAG,`Could not delete lecture ${lectureId}`, resultData )
          useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
        }
      });
    },
    async create(data: CreateLecture) {
      useMutationResult(createMutation, (data) => {
        const resultData = data.createLecture;
        if (resultData.__typename === "Lecture") {
          // Using push is not possible, not-writable array?
          this.data = [...this.data, resultData];
          debug(TAG,`Successfully created lecture ${resultData.id}`, resultData)
          useToasts().success(
            $t("lectureAdministration.lectureCreatedToastMessage", {
              lectureName: resultData.displayName,
            }),
          );
        } else {
          error(TAG,`Could not create lecture`, resultData);
          useToasts().error(resultData.errorCode + " - " + resultData.msg);
        }
      })
      await debug(TAG, "Attempting to create lecture", data);
      createMutation.mutate(data);

      return createMutation.loading;
    },
    async validate(lectureId: string) {
      useMutationResult(validateMutation, (data) => {
        const resultData = data.validateLecture;

        if (resultData.__typename === "Lecture") {
          const index = this.data.findIndex((s) => s.id === lectureId);
          if (index === -1) {
            this.refetch();
          } else {
            this.data[index] = { ...this.data[index], validated: true};
          }
          debug(TAG,`Successfully validated lecture ${lectureId}`, { name: resultData.displayName })
          useToasts().success(
            $t("lectureAdministration.lectureValidatedToastMessage", {
              lectureName: resultData.displayName,
            }),
          );
        } else {
          error(TAG,`Could not validate lecture`, resultData);
          useToasts().error(resultData.errorCode + " - " + resultData.msg);
        }
      });
      await debug(TAG, `Attempting to validate lecture ${lectureId}`);
      validateMutation.mutate({ lectureId });
      
      return validateMutation.loading
    },
    async aliases(lectureId: string, lectureAliases: string[]) {
      useMutationResult(aliasesMutation, (data) => {
        const resultData = data.updateLectureAliases;

        if (resultData.__typename === "Lecture") {
          const index = this.data.findIndex((s) => s.id === lectureId);
          if (index === -1) {
            this.refetch();
          } else {
            this.data[index] = { ...this.data[index], aliases: lectureAliases };
          }
          debug(TAG,`Successfully updated aliases of lecture ${lectureId}`, resultData)
          useToasts().success(
            $t("settings.lectures.lectureUpdateToastMessage", {
              lectureName: resultData.displayName,
            }),
          );
        } else {
          error(TAG,`Could not update aliases of lecture`, resultData);
          useToasts().error(resultData.errorCode + " - " + resultData.msg);
        }
      });
      await debug(TAG, `Attempting to create aliases for lecture ${lectureId}`, { aliases: lectureAliases });
      aliasesMutation.mutate({
        lectureId,
        lectureAliases,
      });
      return aliasesMutation.loading;
    },
    allValidated(lectures: Lecture["id"][] | { id: Lecture["id"] }[]) {
      const ids = lectures.map((lec) =>
        typeof lec === "object" ? lec.id : lec,
      );
      return !ids.find(
        (id) => !this.validated.find((examiner) => examiner.id === id),
      );
    },
  },
  getters: {
    tags: ({ data: state }) => {
      return getTagsFromData({ examiners: [], faculties: [], lectures: state });
    },
    validated: ({ data }) => {
      return data.filter((lec) => lec.validated);
    },
    byId: ({ data }) => {
      return Object.fromEntries(data.map((value) => [value.id, value]));
    },
    isAdding: () => createMutation.loading,
    isUpdating: () => updateMutation.loading,
    isDeleting: () => deleteMutation.loading,
    isValidating: () => validateMutation.loading,
  },
});
