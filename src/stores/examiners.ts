import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import type { Examiner, ExaminerUpdateInput } from "@/model/generated/graphql";
import { getTagsFromData } from "@/services/tagService";
import { useMutation, useQuery } from "@/utils/Apollo";
import { useCatchError, useQueryResult } from "@/utils/ResultWrapper";
import { defineStore } from "pinia";
import { ref } from "vue";
import { useAuth } from "./auth";
import { useToasts } from "./toasts";

const TAG = "ExaminerStore";

const gqlQuery = graphql(`
  query examiners {
    examiners(validated: null) {
      displayName
      id
      institute
      name
      prename
      validated
    }
  }
`);

const createMutation = useMutation(
  graphql(`
    mutation createExaminer($data: ExaminerInput!, $validated: Boolean!) {
      createExaminer(data: $data, validated: $validated) {
        __typename
        ... on Examiner {
          displayName
          id
          institute
          name
          prename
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

const updateMutation = useMutation(
  graphql(`
    mutation updateExaminer(
      $examinerId: ExaminerId!
      $examinerData: ExaminerUpdateInput!
    ) {
      updateExaminer(examinerId: $examinerId, data: $examinerData) {
        __typename
        ... on Examiner {
          id
          displayName
          name
          prename
          institute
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

const validateMutation = useMutation(
  graphql(`
    mutation validateExaminer($examinerId: ExaminerId!) {
      validateExaminer(examinerId: $examinerId) {
        __typename
        ... on Examiner {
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

const deleteMutation = useMutation(
  graphql(`
    mutation deleteExaminer($examinerId: ExaminerId!) {
      deleteExaminer(examinerId: $examinerId) {
        __typename
        ... on Examiner {
          id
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

export type CreateExaminer = {
  data: {
    institute: string;
    name: string;
    prename: string;
  };
  validated: boolean;
};

export const useExaminers = defineStore({
  id: "examiners",
  state: () => {
    const data = ref<Examiner[]>([]);
    const query = useQuery(gqlQuery);
    useQueryResult(query, (result) => {
      debug(TAG,'Successfully fetched examiners', { receivedNumbersOfExaminers: result.examiners.length })
      data.value = [...result.examiners];
    });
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
    async delete(examinerId: string) {
      const result = await deleteMutation.mutate({ examinerId });

      useCatchError(result, (data) => {
        const resultData = data.deleteExaminer;

        if (resultData.__typename === "Examiner") {
          this.data = this.data.filter((examiner) => examiner.id != examinerId);
          debug(TAG,`Successfully deleted examiner ${examinerId}`)
          useToasts().success(
            $t("settings.examiners.examinerDeletedToastMessage", {
              examinerName: resultData.displayName,
            }),
          );
        } else {
          error(TAG,`Could not delete examiner ${examinerId}`, resultData )
          useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
        }
      });
      this.data = this.data.filter((examiner) => examiner.id != examinerId);
    },
    async update(
      examinerId: Examiner["id"],
      examinerData: Partial<ExaminerUpdateInput>,
    ) {
      const result = await updateMutation.mutate({ examinerId, examinerData });

      useCatchError(result, (data) => {
        const resultData = data.updateExaminer;

        if (resultData.__typename === "Examiner") {
          const index = this.data.findIndex((s) => s.id === examinerId);
          if (index === -1) {
            this.refetch();
          } else {
            this.data[index] = resultData;
          }

          debug(TAG,`Successfully updated examiner ${examinerId}`, { data: examinerData })
          useToasts().success(
            $t("settings.examiners.examinerUpdateToastMessage", {
              examinerName: resultData.displayName,
            }),
          );
        } else {
          error(TAG,` Update examiner ${examinerId} failed`, { data: examinerData, ...resultData })
          useToasts().error(resultData.errorCode + " - " + resultData.msg);
        }
      });
    },
    async create(data: CreateExaminer) {
      const result = await createMutation.mutate(data);
      useCatchError(result, (data) => {
        const resultData = data.createExaminer;

        if (resultData.__typename === "Examiner") {
          this.data.push(resultData);
          debug(TAG,`Successfully created examiner ${resultData.id}`, resultData)
          useToasts().success(
            $t("settings.examiners.examinerCreatedToastMessage", {
              examinerName: resultData.displayName,
            }),
          );
        } else {
          error(TAG,`Could not create examiner`, resultData);
          useToasts().error(resultData.errorCode + " - " + resultData.msg);
        }
      });
    },
    async validate(examinerId: Examiner["id"]) {
      const result = await validateMutation.mutate({ examinerId });
      useCatchError(result, (data) => {
        const resultData = data.validateExaminer;

        if (resultData.__typename === "Examiner") {
          const index = this.data.findIndex((s) => s.id === examinerId);
          if (index === -1) {
            this.refetch();
          } else {
            this.data[index].validated = true;
          }
          debug(TAG,`Successfully validated examiner ${examinerId}`, { name: resultData.displayName })
          useToasts().success(
            $t("settings.examiners.examinerValidatedToastMessage", {
              examinerName: resultData.displayName,
            }),
          );
        } else {
          error(TAG,`Could not validate examiner`, resultData);
          useToasts().error(resultData.errorCode + " - " + resultData.msg);
        }
      });
    },
    allValidated(examiners: Examiner["id"][] | { id: Examiner["id"] }[]) {
      const ids = examiners.map((ex) => (typeof ex === "object" ? ex.id : ex));
      return !ids.find(
        (id) => !this.validated.find((examiner) => examiner.id === id),
      );
    },
  },
  getters: {
    tags: ({ data: state }) => {
      return getTagsFromData({ examiners: state, faculties: [], lectures: [] });
    },
    byId: ({ data }) => {
      return Object.fromEntries(data.map((value) => [value.id, value]));
    },
    isAdding: () => createMutation.loading,
    validated: ({ data }) => {
      return data.filter((ex) => ex.validated);
    },
  },
});
