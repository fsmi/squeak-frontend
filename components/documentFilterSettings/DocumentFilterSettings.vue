<template>
  <v-form>
    <v-autocomplete
      v-if="!loading"
      ref="TagFilter"
      v-model="selectedTags"
      chips
      closable-chips
      item-title="name"
      item-value="id"
      multiple
      :filter-keys="['value.name', 'value.aliases']"
      return-object
      :items="tags"
      :menu-props="{ closeOnContentClick: true }"
      @update:model-value="
        () => {
          emitFilterValues();
          //@ts-ignore
          $refs.TagFilter.search = '';
        }
      "
    >
      <template #item="{ props, item }">
        <v-list-item
          v-bind="props"
          :prepend-icon="getIcon(item.raw)"
          :title="item.raw.name"
          :subtitle="item.raw.aliases?.join(', ')"
        />
      </template>
      <template #chip="{ props, item }">
        <v-chip v-bind="props" :color="getColor(item.raw)">
          <v-icon :icon="getIcon(item.raw)" />
          {{ item.raw.name }}
        </v-chip>
      </template>
    </v-autocomplete>
    <div style="display: flex; column-gap: 24px">
      <div>
        <v-checkbox
          v-for="docType in Object.values(DocumentType)"
          :key="docType"
          v-model="selectedDocTypes"
          hide-details
          :label="$t(DocumentTypeToLocalizationId[docType])"
          density="compact"
          :prepend-icon="DocumentTypeToIcon[docType]"
          :value="docType"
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
          :label="
            $t('documentSelection.documentFilterSettings.hiddenDocumentsLabel')
          "
          @update:model-value="emitFilterValues()"
        />
        <v-checkbox
          v-model="otherFilters.onlyDownloadable"
          hide-details
          density="compact"
          :prepend-icon="mdiDownload"
          :label="
            $t(
              'documentSelection.documentFilterSettings.downloadableDocumentsLabel'
            )
          "
          @update:model-value="emitFilterValues()"
        />
        <v-checkbox
          v-model="otherFilters.onlyExcellent"
          hide-details
          density="compact"
          :prepend-icon="mdiSeal"
          :label="
            $t('documentSelection.documentFilterSettings.ratingExcellentLabel')
          "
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
  mdiSeal,
} from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { computed, Ref, ref } from "vue";
import { graphql } from "~/model/generated";
import {
  DocumentFilter,
  DocumentType,
  Permission,
  Rating,
} from "~/model/generated/graphql";
import {
  getTagsFromData,
  SearchOptionType,
  TagSearchOption,
} from "~/services/tagService";
import {
  DocumentTypeToIcon,
  DocumentTypeToLocalizationId,
} from "~/utils/DocumentType";

//TODO The typing should be derived from gql when the backend names are updated
const emit = defineEmits<{
  (e: "filterOptions", filter: DocumentFilter[]): void;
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
  const result: DocumentFilter[] = [];
  const lectureIds = [
    ...new Set(
      selectedTags.value
        .filter((x) => x.type === SearchOptionType.Lecture)
        .map((x) => x.id)
    ),
  ];
  if (lectureIds.length !== 0) {
    result.push({ lectureIds: lectureIds });
  }
  const examinerIds = [
    ...new Set(
      selectedTags.value
        .filter((x) => x.type === SearchOptionType.Examiner)
        .map((x) => x.id)
    ),
  ];
  if (examinerIds.length !== 0) {
    result.push({ examinerIds: examinerIds });
  }
  if (selectedDocTypes.value.length !== 0) {
    result.push({ documentType: selectedDocTypes.value });
  }
  if (!otherFilters.value.showHidden) {
    result.push({ public: true });
  }
  if (otherFilters.value.onlyDownloadable) {
    result.push({ downloadable: true });
  }
  if (otherFilters.value.onlyExcellent) {
    result.push({ rating: [Rating.Excellent] });
  }
  console.log(result);
  emit("filterOptions", result);
};

const { result, loading } = useQuery(TagQuery);
const tags = computed(() =>
  result.value ? getTagsFromData(result.value) : []
);
const selectedDocTypes: Ref<DocumentType[]> = ref([]);
const selectedTags: Ref<TagSearchOption[]> = ref([]);
const otherFilters: Ref<{
  showHidden: boolean;
  onlyDownloadable: boolean;
  onlyExcellent: boolean;
}> = ref({ showHidden: false, onlyDownloadable: false, onlyExcellent: false });

const getIcon = (tag: TagSearchOption) => {
  const iconFromTag: { [tagType in SearchOptionType]: string } = {
    [SearchOptionType.Lecture]: mdiFileDocument,
    [SearchOptionType.Examiner]: mdiAccount,
  };
  return iconFromTag[tag.type];
};

const getColor = (tag: TagSearchOption) => {
  const colorFromTag: { [tagType in SearchOptionType]: string } = {
    [SearchOptionType.Lecture]: "primary",
    [SearchOptionType.Examiner]: "secondary",
  };
  return colorFromTag[tag.type];
};
</script>
