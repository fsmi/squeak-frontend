<template>
  <v-form>
    <v-autocomplete
      v-if="!loading"
      :item-value="
        function (text) {
          return text.id + '_' + text.type;
        }
      "
      item-title="name"
      :items="tags"
      multiple
      chips
      closable-chips
      v-model="selectedTags"
      @update:modelValue="emitFilterValues()"
    >
      <template v-slot:chip="props">
        <v-chip
          :model-value="props.props.modelValue"
          @click:close="props.props['onClick:close']"
          :color="getColor(props.item)"
        >
          <v-icon :icon="getIcon(props.item)" />
          {{ props.item.name }}
        </v-chip>
      </template>
    </v-autocomplete>
    <div style="margin-right: auto">
      <v-checkbox
        hide-details
        density="compact"
        :prepend-icon="mdiPencil"
        v-model="selectedDocTypes"
        :value="DocumentType.WRITTEN_EXAM"
        @update:modelValue="emitFilterValues()"
      ></v-checkbox>
      <v-checkbox
        hide-details
        density="compact"
        :prepend-icon="mdiPencilPlus"
        v-model="selectedDocTypes"
        :value="DocumentType.WRITTEN_MOCK"
        @update:modelValue="emitFilterValues()"
      />
      <v-checkbox
        hide-details
        density="compact"
        :prepend-icon="mdiMessage"
        v-model="selectedDocTypes"
        :value="DocumentType.ORAL_EXAM"
        @update:modelValue="emitFilterValues()"
      />
      <v-checkbox
        hide-details
        density="compact"
        :prepend-icon="mdiMessagePlus"
        v-model="selectedDocTypes"
        :value="DocumentType.ORAL_REEXAM"
        @update:modelValue="emitFilterValues()"
      />
    </div>
  </v-form>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable";
import { Tag, TagType, getTagsFromData } from "~/services/tagService";
import gql from "graphql-tag";
import { computed, Ref } from "@vue/reactivity";
import { ref } from "vue";
import {
  mdiAccount,
  mdiFileDocument,
  mdiMessage,
  mdiPencil,
  mdiPencilPlus,
  mdiMessagePlus,
} from "@mdi/js";
import { DocumentType } from "~/models/DocumentType";

const emit = defineEmits(["filterOptions"]);
const TagQuery = gql`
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
`;
const emitFilterValues = () => {
  const lectureIds = selectedTags.value
    .filter((x) => x.endsWith(TagType.Lecture))
    .map((x) => x.split("_")[0]);
  const examinerIds = selectedTags.value
    .filter((x) => x.endsWith(TagType.Examiner))
    .map((x) => x.split("_")[0]);
  const docTypes =
    selectedDocTypes.value.length === 0 ? undefined : selectedDocTypes.value;
  emit("filterOptions", {
    lectureIds: lectureIds.length === 0 ? undefined : lectureIds,
    examinerIds: examinerIds.length === 0 ? undefined : examinerIds,
    documentTypes: docTypes,
  });
};

const { result, loading } = useQuery<any, any>(TagQuery);
const tags = computed(() =>
  result.value ? getTagsFromData(result.value) : []
);
const selectedDocTypes: Ref<DocumentType[]> = ref([]);
const selectedTags: Ref<string[]> = ref([]);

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
