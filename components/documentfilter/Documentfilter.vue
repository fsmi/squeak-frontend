<template>
  <v-autocomplete
    v-if="!loading"
    item-value="id"
    item-title="name"
    v-model="selectedTags"
    :items="tags"
    multiple
    chips
    closable-chips
  >
    <template v-slot:chip="props">
      <v-chip
        >
        {{ props }}
      </v-chip>
    </template>
  </v-autocomplete>
  {{selectedTags}}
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

//const props = defineProps<{ value: any }>()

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

let selectedTags: string[] = [];

function getIdsFromTags(tags: Tag[]): string[] {
  return Array.from(new Set(tags.map((value) => value.id)));
}

function getSelected(tags:any){
  console.log('tags: ',tags)
  selectedTags = tags
}


function getIcon(tag: Tag) {
  const iconFromTag: { [tagtype in TagType]: string } = {
    [TagType.Lecture]: 'document',
    [TagType.Examiner]: 'person',
  };
  return iconFromTag[tag.type];
}

function getType(tag: Tag) {
  const colorFromTag: { [tagtype in TagType]: string } = {
    [TagType.Lecture]: 'is-primary',
    [TagType.Examiner]: 'is-success',
  };
  return colorFromTag[tag.type];
}
</script>

<style scoped></style>