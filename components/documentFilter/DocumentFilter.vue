<template>
  <v-form>
    <v-autocomplete
      v-if="!loading"
      v-model="selectedTags"
      chips
      closable-chips
      item-title="name"
      item-value="id"
      multiple
      return-object
      :items="tags"
      :menu-props="{ closeOnContentClick: true }"
      @update:model-value="emitFilterValues()"
    >
      <template #chip="{ props, item }">
        <v-chip v-bind="props" :color="getColor(item.raw)">
          <v-icon :icon="getIcon(item.raw)" />
          {{ item.title }}
        </v-chip>
      </template>
    </v-autocomplete>
    <div style="display: flex; column-gap: 24px">
      <div>
        <v-checkbox
          v-model="selectedDocTypes"
          hide-details
          label="Schriftlich"
          density="compact"
          :prepend-icon="mdiPencil"
          :value="DocumentType.WrittenExam"
          @update:model-value="emitFilterValues()"
        />
        <v-checkbox
          v-model="selectedDocTypes"
          hide-details
          label="Probeklausur"
          density="compact"
          :prepend-icon="mdiPencilPlus"
          :value="DocumentType.WrittenMock"
          @update:model-value="emitFilterValues()"
        />
        <v-checkbox
          v-model="selectedDocTypes"
          hide-details
          label="Mündlich"
          density="compact"
          :prepend-icon="mdiMessage"
          :value="DocumentType.OralExam"
          @update:model-value="emitFilterValues()"
        />
        <v-checkbox
          v-model="selectedDocTypes"
          hide-details
          label="Nachprüfung"
          density="compact"
          :prepend-icon="mdiMessagePlus"
          :value="DocumentType.OralReexam"
          @update:model-value="emitFilterValues()"
        />
      </div>
      <div>
        <v-checkbox
          v-if="$auth.hasPermission(Permission.QueryNonPublicDocuments)"
          v-model="otherFilters.showHidden"
          hide-details
          density="compact"
          :prepend-icon="mdiEyeOff"
          label="Versteckte zeigen"
          @update:model-value="emitFilterValues()"
        />
        <v-checkbox
          v-model="otherFilters.onlyDownloadable"
          hide-details
          density="compact"
          :prepend-icon="mdiDownload"
          label="Nur downloadbar"
          @update:model-value="emitFilterValues()"
        />
        <v-checkbox
          v-model="otherFilters.onlyExcellent"
          hide-details
          density="compact"
          :prepend-icon="mdiSeal"
          label="Nur gute"
          @update:model-value="emitFilterValues()"
        />
      </div>
    </div>
  </v-form>
</template>

<script setup lang="ts">
import {
  mdiAccount,
  mdiDownload,
  mdiEyeOff,
  mdiFileDocument,
  mdiMessage,
  mdiMessagePlus,
  mdiPencil,
  mdiPencilPlus,
  mdiSeal,
} from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { computed, Ref, ref } from "vue";
import { graphql } from "~/model/generated";
import { DocumentType, Permission } from "~/model/generated/graphql";
import { getTagsFromData, Tag, TagType } from "~/services/tagService";

//TODO The typing should be derived from gql when the backend names are updated
const emit = defineEmits<{
  (
    e: "filterOptions",
    filter: {
      lectureIds?: string[];
      examinerIds?: string[];
      documentTypes?: DocumentType[];
      showHidden: boolean;
      onlyDownloadable: boolean;
      onlyExcellent: boolean;
    }
  ): void;
}>();
const TagQuery = graphql(`
  query tagData {
    examiners {
      id
      displayName
    }
    lectures {
      id
      displayName
      aliases
    }
  }
`);
const emitFilterValues = () => {
  const lectureIds = selectedTags.value
    .filter((x) => x.type === TagType.Lecture)
    .map((x) => x.id);
  const examinerIds = selectedTags.value
    .filter((x) => x.type === TagType.Examiner)
    .map((x) => x.id);
  const docTypes =
    selectedDocTypes.value.length === 0 ? undefined : selectedDocTypes.value;
  const returns = {
    lectureIds: lectureIds.length === 0 ? undefined : lectureIds,
    examinerIds: examinerIds.length === 0 ? undefined : examinerIds,
    documentTypes: docTypes,
    ...otherFilters.value,
  };
  emit("filterOptions", returns);
};

const { result, loading } = useQuery(TagQuery);
const tags = computed(() =>
  result.value ? getTagsFromData(result.value) : []
);
const selectedDocTypes: Ref<DocumentType[]> = ref([]);
const selectedTags: Ref<Tag[]> = ref([]);
const otherFilters: Ref<{
  showHidden: boolean;
  onlyDownloadable: boolean;
  onlyExcellent: boolean;
}> = ref({ showHidden: false, onlyDownloadable: false, onlyExcellent: false });

const getIcon = (tag: Tag) => {
  const iconFromTag: { [tagType in TagType]: string } = {
    [TagType.Lecture]: mdiFileDocument,
    [TagType.Examiner]: mdiAccount,
  };
  return iconFromTag[tag.type];
};

const getColor = (tag: Tag) => {
  const colorFromTag: { [tagType in TagType]: string } = {
    [TagType.Lecture]: "primary",
    [TagType.Examiner]: "secondary",
  };
  return colorFromTag[tag.type];
};
</script>
