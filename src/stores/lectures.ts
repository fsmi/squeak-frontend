import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  type Lecture,
  type LectureUpdateInput,
} from "@/model/generated/graphql";
import { getTagsFromData } from "@/services/tagService";
import { useMutation, useQuery } from "@/utils/Apollo";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import type { UseMutationReturn } from "@vue/apollo-composable/compat";
import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import { useAuth } from "./auth";
import { useToasts } from "./toasts";

const TAG = "LectureStore";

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

const $auth = useAuth();
export const useLectures = defineStore("lectures", () => {
  // ------------ state -----------------
  const data = ref<LecturePart[]>([]);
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
    debug(TAG, "Successfully fetched lectures", {
      receivedNumberOfLectures: _data.lectures.length,
    });
    data.value = [..._data.lectures];
  });
  query.start();
  useAuth().$subscribe(() => query.refetch());

  // --------------- mutation setup --------------------
  // Update mutation
  const updateLecture =
    ref<
      typeof updateMutation extends UseMutationReturn<infer _T, infer V>
        ? V
        : never
    >();
  watch(updateLecture, async () => {
    if (updateLecture.value !== undefined) {
      await debug(
        TAG,
        `Attempting to update lecture ${updateLecture.value.lectureId}`,
        updateLecture.value.lectureData,
      );
      await updateMutation.mutate(updateLecture.value);
      updateLecture.value = undefined;
    }
  });
  useMutationResult(updateMutation, (result) => {
    const resultData = result.updateLecture;
    const { lectureId, lectureData } = updateLecture.value!;

    if (resultData.__typename === "Lecture") {
      const index = data.value.findIndex(
        (s) => s.id === updateLecture.value?.lectureId,
      );
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = resultData;
      }

      debug(TAG, `Successfully updated lecture ${lectureId}`, {
        data: lectureData,
      });
      useToasts().success(
        $t("settings.lectures.lectureUpdateToastMessage", {
          lectureName: resultData.displayName,
        }),
      );
    } else {
      error(TAG, `Update lecture ${lectureId} failed`, {
        data: lectureData,
        ...resultData,
      });
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
    }
  });

  // Delete mutation
  const deleteLecture =
    ref<
      typeof deleteMutation extends UseMutationReturn<infer _T, infer V>
        ? V
        : never
    >();
  watch(deleteLecture, async (value) => {
    if (value !== undefined) {
      await debug(TAG, `Attempting to delete lecture ${value.lectureId}`);
      await deleteMutation.mutate(deleteLecture.value);
      deleteLecture.value = undefined;
    }
  });
  useMutationResult(deleteMutation, (result) => {
    const resultData = result.deleteLecture;
    const { lectureId } = deleteLecture.value!;

    if (resultData.__typename === "Lecture") {
      data.value = data.value.filter((lecture) => lecture.id != lectureId);
      debug(TAG, `Successfully deleted lecture ${lectureId}`);
      useToasts().success(
        $t("settings.lectures.lectureDeletedToastMessage", {
          lectureName: resultData.displayName,
        }),
      );
    } else {
      error(TAG, `Could not delete lecture ${lectureId}`, resultData);
      useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
    }
  });

  // Create mutation
  const createLecture = ref<
    (typeof createMutation extends UseMutationReturn<infer _T, infer V>
      ? V
      : never) & {
      onResult: (lecture: LecturePart) => void;
      onError: () => void;
    }
  >();
  watch(createLecture, async (value) => {
    if (value !== undefined) {
      await debug(TAG, `Attempting to create lecture`, value);
      await createMutation.mutate(createLecture.value);
      createLecture.value = undefined;
    }
  });
  useMutationResult(createMutation, (result) => {
    const resultData = result.createLecture;
    const { onResult, onError } = createLecture.value!;

    if (resultData.__typename === "Lecture") {
      // Using push is not possible, not-writable array?
      data.value = [...data.value, resultData];
      debug(TAG, `Successfully created lecture ${resultData.id}`, resultData);
      onResult(resultData);
      useToasts().success(
        $t("lectureAdministration.lectureCreatedToastMessage", {
          lectureName: resultData.displayName,
        }),
      );
    } else {
      onError();
      error(TAG, `Could not create lecture`, {
        resultData,
        lecture: createLecture.value,
      });
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
    }
  });

  // Validate mutation
  const validateLecture =
    ref<
      typeof validateMutation extends UseMutationReturn<infer _T, infer V>
        ? V
        : never
    >();
  watch(validateLecture, async (value) => {
    if (value !== undefined) {
      await debug(TAG, `Attempting to validate lecture`, value);
      await validateMutation.mutate(validateLecture.value);
      validateLecture.value = undefined;
    }
  });
  useMutationResult(validateMutation, (result) => {
    const resultData = result.validateLecture;
    const { lectureId } = validateLecture.value!;

    if (resultData.__typename === "Lecture") {
      const index = data.value.findIndex((s) => s.id === lectureId);
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = { ...data.value[index], validated: true };
      }
      debug(TAG, `Successfully validated lecture ${lectureId}`, {
        name: resultData.displayName,
      });
      useToasts().success(
        $t("lectureAdministration.lectureValidatedToastMessage", {
          lectureName: resultData.displayName,
        }),
      );
    } else {
      error(TAG, `Could not validate lecture`, resultData);
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
    }
  });

  // Validate mutation
  const aliasesLecture =
    ref<
      typeof aliasesMutation extends UseMutationReturn<infer _T, infer V>
        ? V
        : never
    >();
  watch(aliasesLecture, async (value) => {
    if (value !== undefined) {
      await debug(TAG, `Attempting to aliases lecture`, value);
      await aliasesMutation.mutate(aliasesLecture.value);
      aliasesLecture.value = undefined;
    }
  });
  useMutationResult(aliasesMutation, (result) => {
    const resultData = result.updateLectureAliases;
    const { lectureId } = aliasesLecture.value!;

    if (resultData.__typename === "Lecture") {
      const index = data.value.findIndex((s) => s.id === lectureId);
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = {
          ...data.value[index],
          aliases: resultData.aliases,
        };
      }
      debug(
        TAG,
        `Successfully updated aliases of lecture ${lectureId}`,
        resultData,
      );
      useToasts().success(
        $t("settings.lectures.lectureUpdateToastMessage", {
          lectureName: resultData.displayName,
        }),
      );
    } else {
      error(TAG, `Could not update aliases of lecture`, resultData);
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
    }
  });

  // ------- actions -----------
  function refetch() {
    query.refetch();
  }

  async function update(
    lectureId: Lecture["id"],
    lectureData: LectureUpdateInput,
  ) {
    if (!$auth.hasPermission(Permission.UpdateData)) {
      error(TAG, "tried to update data without permission", {
        lectureId,
        lectureData,
      });
      return null;
    }
    updateLecture.value = { lectureId, lectureData };
    return updateMutation.loading;
  }

  async function _delete(lectureId: Lecture["id"]) {
    if (!$auth.hasPermission(Permission.DeleteData)) {
      error(TAG, "tried to delete data without permission");
      return null;
    }
    deleteLecture.value = { lectureId };
    return deleteMutation.loading;
  }

  async function create(data: CreateLecture) {
    const result = new Promise<LecturePart>((resolve, reject) => {
      if (data.validated && !$auth.hasPermission(Permission.CreateData)) {
        error(TAG, "tried to create validated data without permission");
        reject();
        return null;
      } else if (
        !data.validated &&
        !$auth.hasPermission(Permission.CreateUnvalidatedData)
      ) {
        reject();
        error(TAG, "tried to create unvalidated data without permission");
        return null;
      }
      createLecture.value = {
        ...data,
        onResult: (data) => resolve(data),
        onError: () => reject(),
      };
    });

    return { loading: createMutation.loading, result };
  }

  async function validate(lectureId: Lecture["id"]) {
    if (!$auth.hasPermission(Permission.ValidateData)) {
      error(TAG, "tried to validate data without permission");
      return null;
    }
    validateLecture.value = { lectureId };
    return validateMutation.loading;
  }

  async function aliases(
    lectureId: Lecture["id"],
    aliases: Lecture["aliases"],
  ) {
    aliasesLecture.value = { lectureId, lectureAliases: aliases };
    return aliasesMutation.loading;
  }

  function allValidated(lectures: Lecture["id"][] | { id: Lecture["id"] }[]) {
    const ids = lectures.map((lec) => (typeof lec === "object" ? lec.id : lec));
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
    aliases,
    allValidated,
  };

  // -------- getters -----------
  const tags = computed(() =>
    getTagsFromData({ examiners: [], faculties: [], lectures: data.value }),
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
