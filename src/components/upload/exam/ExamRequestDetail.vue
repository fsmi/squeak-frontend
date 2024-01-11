<template>
  <v-container>
    <v-row>
      <v-col>
        <inline-edit
          :label="$t(`examAdministration.created`)"
          variant="outlined"
          :density="undefined"
          :model-value="ref(request.created)"
        />
          <!-- @update:model-value="a.display.update" -->
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <inline-autocomplete
          :label="$t('examAdministration.examiners')"
          :model-value="ref(request.document.examiners)"
          :items="examinerTags"
          item-title="name"
          item-value="id"
          :filter-keys="[
            'raw.name',
            'raw.aliases',
            'value.name',
            'value.aliases',
          ]"
          variant="outlined"
          :density="undefined"
          return-object
        >
          <!-- @update:model-value="a.display.update" -->
          <template #chip="{ props: chipProps, item }">
            <v-chip
              v-bind="chipProps"
              :color="getColorForTag(item.raw)"
              style="min-width: max-content"
            >
              <v-icon :icon="getIconForTag(item.raw)" />
              {{ item.raw.name }}
            </v-chip>
          </template>
        </inline-autocomplete>
      </v-col>
      <v-col>
        <inline-autocomplete
          :label="$t('examAdministration.lectures')"
          :model-value="ref(request.document.lectures)"
          :items="lectureTags"
          item-title="name"
          item-value="id"
          :filter-keys="[
            'raw.name',
            'raw.aliases',
            'value.name',
            'value.aliases',
          ]"
          variant="outlined"
          :density="undefined"
          return-object
        >
          <!-- @update:model-value="a.display.update" -->
          <template #chip="{ props: chipProps, item }">
            <v-chip
              v-bind="chipProps"
              :color="getColorForTag(item.raw)"
              style="min-width: max-content"
            >
              <v-icon :icon="getIconForTag(item.raw)" />
              {{ item.raw.name }}
            </v-chip>
          </template>
        </inline-autocomplete>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <inline-edit
          :label="$t(`examAdministration.examDate`)"
          variant="outlined"
          :density="undefined"
          :model-value="ref(request.document.date)"
        />
          <!-- @update:model-value="a.display.update" -->
      </v-col>
      <v-col>
        <inline-edit
          :label="$t(`examAdministration.documentType`)"
          variant="outlined"
          :density="undefined"
          :model-value="ref(request.document.type)"
        />
          <!-- @update:model-value="a.display.update" -->
      </v-col>
      <v-col>
        <inline-edit
          :label="$t(`examAdministration.examSemester`)"
          variant="outlined"
          :density="undefined"
          :model-value="ref(request.document.semester)"
        />
          <!-- @update:model-value="a.display.update" -->
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <v-file-input
          :label="$t(`examAdministration.fileUpload`)"
          variant="outlined"
          prepend-icon=""
          :prepend-inner-icon="mdiPaperclip"
        />
      </v-col>
    </v-row>
  </v-container>
  <v-container>
    <v-btn-group style="min-width: max-content">
      <v-btn
        v-if="
          request.state === RequestState.New
        "
        style="min-width: max-content"
        color="primary"
        @click="() => updateRequestState(RequestState.Requested)"
      >
        {{ $t(`examAdministration.stateChange.${RequestState.Requested}`) }}
      </v-btn>
      <v-btn
        v-if="
          request.state === RequestState.Requested
        "
        style="min-width: max-content"
        color="primary"
        @click="() => updateRequestState(RequestState.Todo)"
      >
        {{ $t(`examAdministration.stateChange.${RequestState.Todo}`) }}
      </v-btn>
      <v-btn
        v-else
        style="min-width: max-content"
        color="primary"
        @click="() => updateRequestState(RequestState.Done)"
      >
        {{ $t(`examAdministration.stateChange.${RequestState.Done}`) }}
      </v-btn>
      <v-btn color="primary" variant="tonal" style="min-width: max-content">
        <v-icon :icon="mdiChevronDown"></v-icon>

        <v-menu activator="parent">
          <v-list>
            <template
              v-for="state, index in Object.values(RequestState).filter(s => s !== RequestState.New)"
              :key="index"            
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
import type { ExamRequestPart } from "./ExamRequests.vue";
import inlineEdit from "@/components/core/inlineEdit.vue";
import inlineAutocomplete from "@/components/core/inlineAutocomplete.vue";
import { getColorForTag, getIconForTag, type TagSearchOption } from "@/services/tagService";
import { mdiChevronDown, mdiPaperclip } from "@mdi/js";
import { RequestState } from "@/model/generated/graphql";

const props = defineProps<{
  request: ExamRequestPart;
  lectureTags: TagSearchOption[],
  examinerTags: TagSearchOption[],
}>();

const validOtherOptionRequestState = (current: RequestState, next: RequestState) => {
  switch (current) {
    case RequestState.New: return true;
    case RequestState.Requested: return [RequestState.Rejected, RequestState.Todo, RequestState.Done].includes(next);
    case RequestState.Todo: return [RequestState.Requested, RequestState.Rejected, RequestState.Done].includes(next);
    case RequestState.Rejected: return [RequestState.Requested, RequestState.Todo].includes(next);
    case RequestState.Done: return [RequestState.Requested, RequestState.Todo].includes(next);
  }
}

const updateRequestState = (state: RequestState) => {

}
</script>
