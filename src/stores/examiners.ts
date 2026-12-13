import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  type Examiner,
  type ExaminerUpdateInput,
} from "@/model/generated/graphql";
import { getTagsFromData } from "@/services/tagService";
import { useMutation, useQuery } from "@/utils/Apollo";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import type { UseMutationReturn } from "@vue/apollo-composable/compat";
import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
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
        ... on InvalidIdError {
          errorCode
          msg
          dataKind
          invalidId
        }
        ... on GeneralError {
          errorCode
          msg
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

const $auth = useAuth();
export const useExaminers = defineStore("examiners", () => {
  // ------------ state -----------------
  const data = ref<Examiner[]>([]);
  const state = {
    data,
    isAdding: createMutation.loading,
    isUpdating: updateMutation.loading,
    isDeleting: deleteMutation.loading,
    isValidating: validateMutation.loading,
  };

  // query setup
  const query = useQuery(gqlQuery);
  useQueryResult(query, (_data) => {
    debug(TAG, "Successfully fetched examiners", {
      receivedNumberOfExaminers: _data.examiners.length,
    });
    data.value = [..._data.examiners];
  });
  query.start();
  useAuth().$subscribe(() => query.refetch());

  // --------------- mutation setup --------------------
  // Update mutation
  const updateExaminer =
    ref<
      typeof updateMutation extends UseMutationReturn<infer _T, infer V>
        ? V
        : never
    >();
  watch(updateExaminer, async () => {
    if (updateExaminer.value !== undefined) {
      await debug(
        TAG,
        `Attempting to update examiner ${updateExaminer.value.examinerId}`,
        updateExaminer.value.examinerData,
      );
      await updateMutation.mutate(updateExaminer.value);
      updateExaminer.value = undefined;
    }
  });
  useMutationResult(updateMutation, (result) => {
    const resultData = result.updateExaminer;
    const { examinerId, examinerData } = updateExaminer.value!;

    if (resultData.__typename === "Examiner") {
      const index = data.value.findIndex(
        (s) => s.id === updateExaminer.value?.examinerId,
      );
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = resultData;
      }

      debug(TAG, `Successfully updated examiner ${examinerId}`, {
        data: examinerData,
      });
      useToasts().success(
        $t("settings.examiners.examinerUpdateToastMessage", {
          examinerName: resultData.displayName,
        }),
      );
    } else {
      error(TAG, `Update examiner ${examinerId} failed`, {
        data: examinerData,
        ...resultData,
      });
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
    }
  });

  // Delete mutation
  const deleteExaminer =
    ref<
      typeof deleteMutation extends UseMutationReturn<infer _T, infer V>
        ? V
        : never
    >();
  watch(deleteExaminer, async (value) => {
    if (value !== undefined) {
      await debug(TAG, `Attempting to delete examiner ${value.examinerId}`);
      await deleteMutation.mutate(deleteExaminer.value);
      deleteExaminer.value = undefined;
    }
  });
  useMutationResult(deleteMutation, (result) => {
    const resultData = result.deleteExaminer;
    const { examinerId } = deleteExaminer.value!;

    if (resultData.__typename === "Examiner") {
      data.value = data.value.filter((examiner) => examiner.id != examinerId);
      debug(TAG, `Successfully deleted examiner ${examinerId}`);
      useToasts().success(
        $t("settings.examiners.examinerDeletedToastMessage", {
          examinerName: resultData.displayName,
        }),
      );
    } else {
      error(TAG, `Could not delete examiner ${examinerId}`, resultData);
      useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
    }
  });

  // Create mutation
  const createExaminer = ref<
    (typeof createMutation extends UseMutationReturn<infer _T, infer V>
      ? V
      : never) & {
      onResult: (lecture: Examiner) => void;
      onError: () => void;
    }
  >();
  watch(createExaminer, async (value) => {
    if (value !== undefined) {
      await debug(TAG, `Attempting to create examiner`, value);
      await createMutation.mutate(createExaminer.value);
      createExaminer.value = undefined;
    }
  });
  useMutationResult(createMutation, (result) => {
    const resultData = result.createExaminer;

    if (resultData.__typename === "Examiner") {
      // Using push is not possible, not-writable array?
      data.value = [...data.value, resultData];
      debug(TAG, `Successfully created examiner ${resultData.id}`, resultData);
      createExaminer.value?.onResult(resultData);
      useToasts().success(
        $t("examinerAdministration.examinerCreatedToastMessage", {
          examinerName: resultData.displayName,
        }),
      );
    } else {
      error(TAG, `Could not create examiner`, {
        resultData,
        examiner: createExaminer.value,
      });
      createExaminer.value?.onError();
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
    }
  });

  // Validate mutation
  const validateExaminer =
    ref<
      typeof validateMutation extends UseMutationReturn<infer _T, infer V>
        ? V
        : never
    >();
  watch(validateExaminer, async (value) => {
    if (value !== undefined) {
      await debug(TAG, `Attempting to validate examiner`, value);
      await validateMutation.mutate(validateExaminer.value);
      validateExaminer.value = undefined;
    }
  });
  useMutationResult(validateMutation, (result) => {
    const resultData = result.validateExaminer;
    const { examinerId } = validateExaminer.value!;

    if (resultData.__typename === "Examiner") {
      const index = data.value.findIndex((s) => s.id === examinerId);
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = { ...data.value[index], validated: true };
      }
      debug(TAG, `Successfully validated examiner ${examinerId}`, {
        name: resultData.displayName,
      });
      useToasts().success(
        $t("examinerAdministration.examinerValidatedToastMessage", {
          examinerName: resultData.displayName,
        }),
      );
    } else {
      error(TAG, `Could not validate examiner`, resultData);
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
    }
  });

  // ------- actions -----------
  function refetch() {
    query.refetch();
  }

  async function update(
    examinerId: Examiner["id"],
    examinerData: ExaminerUpdateInput,
  ) {
    if (!$auth.hasPermission(Permission.UpdateData)) {
      error(TAG, "tried to update data without permission", {
        examinerId,
        examinerData,
      });
      return null;
    }
    updateExaminer.value = { examinerId, examinerData };
    return updateMutation.loading;
  }

  async function _delete(examinerId: Examiner["id"]) {
    if (!$auth.hasPermission(Permission.DeleteData)) {
      error(TAG, "tried to delete data without permission");
      return null;
    }
    deleteExaminer.value = { examinerId };
    return deleteMutation.loading;
  }

  async function create(data: CreateExaminer) {
    const result = new Promise<Examiner>((resolve, reject) => {
      if (data.validated && !$auth.hasPermission(Permission.CreateData)) {
        reject();
        error(TAG, "tried to create validated data without permission");
        return null;
      } else if (
        !data.validated &&
        !$auth.hasPermission(Permission.CreateUnvalidatedData)
      ) {
        reject();
        error(TAG, "tried to create unvalidated data without permission");
        return null;
      }
      createExaminer.value = {
        ...data,
        onResult: (data) => resolve(data),
        onError: () => reject(),
      };
    });

    return { loading: createMutation.loading, result };
  }

  async function validate(examinerId: Examiner["id"]) {
    if (!$auth.hasPermission(Permission.ValidateData)) {
      error(TAG, "tried to validate data without permission");
      return null;
    }
    validateExaminer.value = { examinerId };
    return validateMutation.loading;
  }

  function allValidated(
    examiners: Examiner["id"][] | { id: Examiner["id"] }[],
  ) {
    const ids = examiners.map((lec) =>
      typeof lec === "object" ? lec.id : lec,
    );
    return !ids.find(
      (id) => !validated.value.find((examiner) => examiner.id === id),
    );
  }

  const actions = {
    refetch,
    update,
    delete: _delete,
    create,
    validate,
    allValidated,
  };

  // -------- getters -----------
  const tags = computed(() =>
    getTagsFromData({ examiners: data.value, faculties: [], lectures: [] }),
  );
  const validated = computed(() => data.value.filter((lec) => lec.validated));
  const byId = computed(() =>
    Object.fromEntries(data.value.map((value) => [value.id, value])),
  );

  const getters = {
    tags,
    validated,
    byId,
  };

  return { ...state, ...actions, ...getters };
});
