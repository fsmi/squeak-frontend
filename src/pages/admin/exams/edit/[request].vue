<template>
  <FilePreviewLayout>
    <v-btn
      variant="text"
      :text="$t('examRequest.kanbanBoardLink')"
      :prepend-icon="mdiChevronLeft"
      :to="`/admin/exams/${faculty ? `${faculty}/` : ''}overview${semester ? `/${trimSpaceSemester(semester)}` : ''}`"
    />
    <ExamRequestDetail v-if="request" :request="request" />
  </FilePreviewLayout>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import FilePreviewLayout from "@/layouts/FilePreviewLayout.vue";
import ExamRequestDetail from "@/components/exams/ExamRequestDetail.vue";
import { useQuery } from "@vue/apollo-composable/compat";
import { graphql } from "@/model/generated";
import { ref } from "vue";
import { useQueryResult } from "@/utils/ResultWrapper";
import type { ExamRequestPart } from "@/stores/examRequests";
import { useRoute } from "vue-router";
import { useFilePreview } from "@/stores/filePreview";
import { Permission, type Faculty } from "@/model/generated/graphql";
import { useAuth } from "@/stores/auth";
import { mdiChevronLeft } from "@mdi/js";
import {
  addSpaceToSemester,
  isSemester,
  trimSpaceSemester,
  type Semester,
} from "@/utils/Semester";

const TAG = "ExactExamRequest";

const $route = useRoute();
const $file = useFilePreview();
const $auth = useAuth();
const request = ref<ExamRequestPart>();

// Optional context forwarded via query params, e.g. by the Kanban board's
// edit link (`/admin/exams/edit/<id>?faculty=<displayName>&semester=`).
const faculty =
  typeof $route.query.faculty === "string"
    ? ($route.query.faculty as Faculty["displayName"])
    : undefined;
const semester =
  typeof $route.query.semester === "string"
    ? (addSpaceToSemester($route.query.semester) ??
      (isSemester($route.query.semester)
        ? ($route.query.semester as Semester)
        : undefined))
    : undefined;

info(TAG, "attempt to query exam request by id").then(() =>
  debug(TAG, "attempted parameters", {
    routeParams: $route.params,
    queryParams: { faculty, semester },
    attemptedId: ($route.params as { request: ExamRequestPart["id"] }).request,
  }),
);
const query = useQuery(
  graphql(`
    query singleExamRequest(
      $request: RequestId!
      $hasInternalDocumentPermission: Boolean!
      $hasAccessUserData: Boolean!
    ) {
      examRequestsById(ids: [$request]) {
        assignedUser @include(if: $hasAccessUserData) {
          identifier
          displayName
        }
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
          public
          languages
          rating
          publicComment
          internalComment @include(if: $hasInternalDocumentPermission)
          ... on WrittenExam {
            solution
          }
        }
      }
    }
  `),
  {
    request: ($route.params as { request: ExamRequestPart["id"] }).request,
    hasInternalDocumentPermission: $auth[Permission.AccessInternalDocumentData],
    hasAccessUserData: $auth[Permission.AccessUserData],
  },
);
useQueryResult(query, (result) => {
  info(TAG, "received response for exam request by id query").then(() =>
    debug(TAG, "result", result),
  );
  if (result.examRequestsById) {
    info(TAG, "successfully retreived exam request by id", {
      id: result.examRequestsById,
    });
    request.value = result.examRequestsById[0] ?? undefined;
    $file.preview(request.value?.id);
  }
});

definePage({
  meta: {
    access: async () => {
      // This is currently a restriction of the unplug-vue-router package
      // This will be resolved as stated in https://github.com/posva/unplugin-vue-router/issues/231
      const permissions = (await import("@/model/generated/graphql"))
        .Permission;
      return [permissions.UpdateExamRequests, permissions.QueryRequestsById];
    },
  },
});
</script>
