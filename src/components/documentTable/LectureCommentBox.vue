<!-- The lecture comment box displays all lecture comments for given documents. -->

<template>
  <v-alert
    v-if="lectures.filter(({ comment }) => comment).length > 0"
    type="info"
  >
    <v-alert-title>{{
      $t("documentSelection.documentTable.commentBoxTitle")
    }}</v-alert-title>
    <v-list bg-color="transparent" density="compact">
      <v-list-item
        v-for="lecture in lectures"
        :key="lecture.id"
        style="padding: 0"
      >
        <v-list-item-title
          ><b>{{ lecture.displayName }}</b></v-list-item-title
        >
        {{ lecture.comment }}
      </v-list-item>
    </v-list>
  </v-alert>
</template>

<script setup lang="ts">
import { computed } from "vue";

const lectures = computed(() =>
  props.documents
    .flatMap((document) => document.lectures)
    .filter((value, index, array) => array.indexOf(value) === index) // remove duplicates
    .filter((lecture) => lecture.comment)
    .sort((a, b) => a.displayName.localeCompare(b.displayName)),
);

type DocumentsProp = Array<{
  lectures: Array<{
    id: string;
    displayName: string;
    comment?: string | null;
  }>;
}>;

const props = defineProps({
  documents: {
    type: Object as () => DocumentsProp,
    required: true,
  },
});
</script>
