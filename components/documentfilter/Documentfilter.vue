<template>
  <v-autocomplete
    v-if="!loading"
    item-value="id"
    item-title="name"
    :items="tags"
    multiple
    chips
    closable-chips
    v-model="selectedTags"
    @update:modelValue="$emit('inputTags',$event)"
  >
    <template v-slot:chip="props">
      <v-chip
          :model-value="props.props.modelValue"
          @click:close="props.props['onClick:close']"
          :color="getColor(props.item)"
        >
        <v-icon :icon="getIcon(props.item)"/>
        {{ props.item.name }}
      </v-chip>
    </template>
  </v-autocomplete>
</template>

<script setup lang="ts">
import {useQuery} from '@vue/apollo-composable'
import {
  Tag,
  TagType,
  getTagsFromData,
} from '~/services/tagService';
import gql from 'graphql-tag';
import {computed} from "@vue/reactivity";
import { ref } from 'vue'
import { mdiAccount, mdiFileDocument } from '@mdi/js';

const emit = defineEmits(['inputTags'])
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
`

const {
  result,
  loading,
} = useQuery<any, any>(TagQuery, {}, {
  //prefetch: false, // prefetch: false will fetch on client
})
const tags = computed(() =>  result.value?getTagsFromData(result.value):{lectures:[], examiners:[]})

const selectedTags = ref([]);

function getIdsFromTags(tags: Tag[]): string[] {
  return Array.from(new Set(tags.map((value) => value.id)));
}

function getIcon(tag: Tag) {
  const iconFromTag: { [tagtype in TagType]: string } = {
    [TagType.Lecture]: mdiAccount,
    [TagType.Examiner]: mdiFileDocument,
  };
  return iconFromTag[tag.type];
}

function getColor(tag: Tag) {
  const colorFromTag: { [tagtype in TagType]: string } = {
    [TagType.Lecture]: 'primary',
    [TagType.Examiner]: 'secondary',
  };
  return colorFromTag[tag.type];
}
</script>

<style scoped></style>