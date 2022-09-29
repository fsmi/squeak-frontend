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
      :menu-props="{ closeOnContentClick: true }"
      v-model="selectedTags"
      @update:modelValue="emitFilterValues()"
    >
      <template v-slot:chip="props">
        <v-chip
          closable
          :color="getColor(props.item.raw)"
          @click:close="props.props['onClick:close']"
        >
          <v-icon :icon="getIcon(props.item.raw)" />
          {{ props.item.title }}
        </v-chip>
      </template>
    </v-autocomplete>
    <div style="display: flex; column-gap: 24px">
      <div>
        <v-checkbox
          hide-details
          label="Schriftlich"
          density="compact"
          :prepend-icon="mdiPencil"
          v-model="selectedDocTypes"
          :value="DocumentType.WRITTEN_EXAM"
          @update:modelValue="emitFilterValues()"
        />
        <v-checkbox
          hide-details
          label="Probeklausur"
          density="compact"
          :prepend-icon="mdiPencilPlus"
          v-model="selectedDocTypes"
          :value="DocumentType.WRITTEN_MOCK"
          @update:modelValue="emitFilterValues()"
        />
        <v-checkbox
          hide-details
          label="Mündlich"
          density="compact"
          :prepend-icon="mdiMessage"
          v-model="selectedDocTypes"
          :value="DocumentType.ORAL_EXAM"
          @update:modelValue="emitFilterValues()"
        />
        <v-checkbox
          hide-details
          label="Nachprüfung"
          density="compact"
          :prepend-icon="mdiMessagePlus"
          v-model="selectedDocTypes"
          :value="DocumentType.ORAL_REEXAM"
          @update:modelValue="emitFilterValues()"
        />
      </div>
      <div>
        <v-checkbox
          hide-details
          density="compact"
          :prepend-icon="mdiEyeOff"
          label="Versteckte zeigen"
          v-model="otherFilters.showHidden"
          v-if="$auth.hasPermission('query-non-public-documents')"
          @update:modelValue="emitFilterValues()"
        />
        <v-checkbox
          hide-details
          density="compact"
          :prepend-icon="mdiDownload"
          label="Nur downloadbar"
          v-model="otherFilters.onlyDownloadable"
          @update:modelValue="emitFilterValues()"
        />
        <v-checkbox
          hide-details
          density="compact"
          :prepend-icon="mdiSeal"
          label="Nur gute"
          v-model="otherFilters.onlyExcellent"
          @update:modelValue="emitFilterValues()"
        />
      </div>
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
  mdiSeal,
  mdiEyeOff,
  mdiDownload,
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
  const returns = {
    lectureIds: lectureIds.length === 0 ? undefined : lectureIds,
    examinerIds: examinerIds.length === 0 ? undefined : examinerIds,
    documentTypes: docTypes,
    ...otherFilters.value,
  };
  emit("filterOptions", returns);
};

const { result, loading } = useQuery<any, any>(TagQuery);
const tags = computed(() =>
  result.value ? getTagsFromData(result.value) : []
);
const selectedDocTypes: Ref<DocumentType[]> = ref([]);
const selectedTags: Ref<string[]> = ref([]);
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
