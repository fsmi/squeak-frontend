<template>
    <v-container fluid>
        <v-row justify="center">
            <v-col cols="10">
                <v-select 
                    label="Was für eine Prüfung war es?"
                    v-model="selectedExamType"
                    variant="outlined"
                    :items="examTypes"
                    item-title="name"
                    item-value="type"
                 />
                <v-autocomplete
                    chips
                    v-model="selectedLectures"
                    closable-chips
                    multiple
                    label="Vorlesungen"
                    :items="tags.filter((e) => e.type === 'Vorlesung' )"
                    item-title="name"
                    item-value="id"
                    variant="outlined"
                    return-object
                />
                <v-autocomplete
                    chips
                    v-model="selectedExaminers"
                    closable-chips
                    multiple
                    label="Prüfer"
                    :items="tags.filter((e) => e.type === 'Prüfer' )"
                    item-title="name"
                    item-value="id"
                    variant="outlined"
                    return-object
                />
                <input label="Datum" type="date">
                <v-text-field label="Bezeichner für Pfandeintrag" variant="outlined" />
                <v-text-field label="Semester" variant="outlined" />
                <v-file-input label="Datei (.pdf)" variant="outlined" />
            </v-col>
            <v-col cols="10">
                <v-btn flat block :prepend-icon="mdiFileSendOutline" color="secondary">Abschicken</v-btn>
            </v-col>
        </v-row>
    </v-container>
</template>

<script setup lang="ts">
import { DocumentType } from '~/models/DocumentType';
import { useQuery } from "@vue/apollo-composable";
import { Tag, TagType, getTagsFromData } from "~/services/tagService";
import gql from "graphql-tag";
import { computed, Ref } from "@vue/reactivity";
import { ref } from "vue";
import { graphql } from '~~/gql/generated';
import { mdiFileSendOutline } from '@mdi/js';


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
        `)

        const { result, loading } = useQuery(TagQuery);
        const tags = computed(() =>
        result.value ? getTagsFromData(result.value) : []
        );

        const examTypes = [
            {type: DocumentType.ORAL_EXAM, name: 'Mündliche Prüfung'},
            {type: DocumentType.ORAL_REEXAM, name: 'Mündliche Nachprüfung'},
            {type: DocumentType.WRITTEN_EXAM, name: 'Klausur'},
            {type: DocumentType.WRITTEN_MOCK, name: 'Probeklausur'}
        ]

        const selectedExamType: Ref<DocumentType> = ref(undefined);

        const selectedLectures: Ref<any[]> = ref([]);
        
        const selectedExaminers: Ref<any[]> = ref([]);

</script>

<style>

</style>