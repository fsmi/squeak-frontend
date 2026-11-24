<template>
  <div class="overflow-x-scroll d-inline-block w-100">
    <v-container
      v-if="
        states.reduce((acc, state) => acc + examRequests[state].length, 0) > 0
      "
      class="d-flex flex-row ma-0 pa-0"
    >
      <v-row
        v-for="state in states"
        :key="state"
        class="d-flex flex-column ma-0 pa-0"
        style="min-width: 20rem; width: fit-content"
      >
        <v-col class="flex-grow-0"
          ><v-list
            :disabled="
              draggedRequest &&
              !isValidNextRequestState(draggedRequest.state, state)
            "
          >
            <v-list-item :title="$t(RequestStateToLocalizationId[state])" />
          </v-list>
        </v-col>
        <v-col class="ma-0 pa-0">
          <v-list
            class="h-100"
            :disabled="
              draggedRequest &&
              !isValidNextRequestState(draggedRequest.state, state)
            "
          >
            <VueDraggableNext
              v-model="examRequests[state]"
              class="h-100"
              group="examRequests"
              :state="state"
              :move="onMove"
              @start="
                (event: unknown) => {
                  if ($auth[Permission.UpdateExamRequests]) {
                    // @ts-ignore doc explains the shape of the event
                    draggedRequest = examRequests[state][event.oldIndex];
                  }
                }
              "
              @end="() => (draggedRequest = undefined)"
              @change="onStateChanged"
            >
              <v-list-item v-if="isLoading">
                <v-skeleton-loader :loading="isLoading" type="card" />
              </v-list-item>
              <v-list-item
                v-for="request in examRequests[state]"
                v-else
                :key="request.id"
              >
                <v-card class="ma-0 pa-0 cursor-grab" variant="tonal">
                  <v-card-title>
                    {{ getCombinedNameString(request.document.lectures) }}
                  </v-card-title>
                  <v-card-text>
                    {{ getCombinedNameString(request.document.examiners) }}
                  </v-card-text>
                  <v-card-actions>
                    <v-chip>{{ request.document.semester }}</v-chip>
                    <v-chip v-if="request.assignedUser" color="primary">{{
                      request.assignedUser.displayName
                    }}</v-chip>
                    <v-spacer />
                    <v-btn
                      :icon="mdiPencil"
                      :to="{
                        path: `/admin/exams/edit/${request.id}`,
                        query: {
                          faculty: faculty
                            ? useFaculties().byId[faculty]?.displayName
                            : undefined,
                          semester,
                        },
                      }"
                    />
                  </v-card-actions>
                </v-card>
              </v-list-item>
            </VueDraggableNext>
          </v-list>
        </v-col>
      </v-row>
    </v-container>
    <v-container v-else class="d-flex flex-row ma-0 pa-0">
      <v-alert variant="tonal" density="comfortable" class="ma-4">
        <div class="d-flex mt-n1 justify-space-between align-center">
          <div class="text-h6 font-weight-medium">
            {{ $t("examAdministration.noExams.title") }}
          </div>
        </div>
        <div class="mt-2">
          {{ $t("examAdministration.noExams.body") }}
        </div>
      </v-alert>
    </v-container>
  </div>
</template>
<script lang="ts" setup>
import { graphql } from "@/model/generated";
import {
  Permission,
  RequestState,
  type ExamRequestFilter,
  type Faculty,
} from "@/model/generated/graphql";
import type { GraphqlResponseType } from "@/utils/Apollo";
import { RequestStateToLocalizationId } from "@/utils/RequestState";
import { useQueryResult } from "@/utils/ResultWrapper";
import { useQuery } from "@vue/apollo-composable";
import { ref, watchEffect } from "vue";
import { VueDraggableNext } from "vue-draggable-next";
import { getCombinedNameString } from "@/utils/DataParsingService";
import { isValidNextRequestState } from "@/utils/ExamRequest";
import { useExamRequests } from "@/stores/examRequests";
import { useFaculties } from "@/stores/faculties";
import { mdiPencil } from "@mdi/js";
import { currentSemester, type Semester } from "@/utils/Semester";
import { useAuth } from "@/stores/auth";
import { useDisplay } from "vuetify/lib/composables/display";

const TAG = "ExamRequestKanbanBoard";

const $mobile = useDisplay().mobile;

const { semester = currentSemester(), faculty = undefined } = defineProps<{
  semester?: Semester;
  faculty?: Faculty["id"];
}>();

const $examRequests = useExamRequests();
const $auth = useAuth();

const count = ref<number>(100);
const states = [
  RequestState.New,
  RequestState.Requested,
  RequestState.Todo,
  RequestState.Rejected,
  RequestState.Done,
];

// vue-draggable-next provides context information in form of the next adjacent element (aka exam request) the dragged element is dropped to during the onMove event
// If there are none, we will not be provided any context information and cannot infer the dropping location.
// To mitigate this, there will always be a dummy element in form of the request state of the column.
// As the request state is a primitive element, we can easily filter by the type.
type KanbanItemData = GraphqlResponseType<
  typeof query
>["examRequests"]["results"][0];
type StateGroupedExamRequests = {
  [state in RequestState]: KanbanItemData[];
};
const examRequests = ref<StateGroupedExamRequests>(
  Object.fromEntries(
    states.map((state) => [
      state,
      [] as StateGroupedExamRequests[RequestState],
    ]),
  ) as StateGroupedExamRequests,
);

const getFilters: () => ExamRequestFilter[] = () => {
  const filters = [] as ExamRequestFilter[];
  if (semester) {
    filters.push(
      { document: { semesterAfter: semester } },
      { document: { semesterBefore: semester } },
    );
  }
  if (faculty) {
    filters.push({ document: { faculty: faculty } });
  }
  return filters;
};

const query = useQuery(
  graphql(`
    query getExamRequestsForKanban(
      $filters: [ExamRequestFilter!]!
      $count: Int!
    ) {
      examRequests(filters: $filters, count: $count) {
        results {
          id
          created
          assignedUser {
            username
            displayName
          }
          state
          document {
            semester
            examiners {
              id
              displayName
            }
            lectures {
              id
              displayName
            }
          }
        }
      }
    }
  `),
  { filters: getFilters(), count: count.value },
);
const isLoading = query.loading;
useQueryResult(
  query,
  (result) => {
    if (result.examRequests) {
      info(TAG, `Successfully fetched exam requests for overview`, {
        filters: getFilters(),
        count,
      }).then(() => debug(TAG, "Results", result));
      states.forEach((state) => (examRequests.value[state] = []));
      result.examRequests.results.forEach((request) =>
        examRequests.value[request.state].push(request),
      );
    }
  },
  false,
);
watchEffect(() => {
  query.refetch({ filters: getFilters(), count: count.value });
});

const draggedRequest = ref<KanbanItemData>();
const nextState = ref<RequestState>();
// Controls if a drage is valid or not and cancels if needed.
// This ensures that no exam request may be returned into a not intended state.
// Also remember the state of the related context if we would allow to move the requests to update properly.
function onMove(event: object): boolean {
  if (draggedRequest.value && "to" in event) {
    const e = event as {
      to: HTMLElement;
    };
    const targetState = e.to.getAttribute("state") as RequestState | undefined;
    if (
      targetState !== undefined &&
      isValidNextRequestState(draggedRequest.value.state, targetState)
    ) {
      nextState.value = targetState;
      return true;
    }
    return false;
  }
  return false;
}

function onStateChanged(event: object) {
  if (
    "added" in event &&
    nextState.value !== undefined &&
    draggedRequest.value !== undefined
  ) {
    $examRequests.updateState(draggedRequest.value.id, nextState.value);
    nextState.value = undefined;
  }
}
</script>
