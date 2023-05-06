<template>
  <ClientOnly>
    <div>
      <v-card
        v-for="group in groupedDocuments"
        :key="group.name"
        variant="outlined"
        class="ma-2 rounded-lg"
      >
        <v-card-title class="text-wrap">
          {{ group.name }}
        </v-card-title>
        <v-card-subtitle>
          {{ $t(DocumentTypeToLocalizationId[group.type]) }}
        </v-card-subtitle>
        <v-list class="bg-transparent ma-0">
          <v-list-item
            v-for="(document, index) in group.documents"
            :key="index"
          >
            <template #prepend>
              <span class="mr-4">
                {{ 1 + index }}
              </span>
            </template>
            <v-list-item-title class="text-wrap">
              {{
                group.type === DocumentType.WrittenExam
                  ? getCombinedNameString(document.lectures) + " &centerdot;"
                  : ""
              }}
              {{ getCombinedNameString(document.examiners) }}
            </v-list-item-title>
            <v-list-item-subtitle class="mb-0 pb-0">
              {{
                document.numPages +
                $t("documentSelection.documentTable.pageCountColumnLabel")
              }}
            </v-list-item-subtitle>
            <template #append>
              <v-btn
                :icon="mdiCartRemove"
                variant="plain"
                class="text-error"
                @click="$useCart.removeDocument(document.id)"
              />
            </template>
          </v-list-item>
        </v-list>
      </v-card>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
import { mdiCartRemove } from "@mdi/js";
import { ComputedRef } from "vue";
import { DocumentType } from "~/model/generated/graphql";
import { PartialDocument } from "~/plugins/cart.client";

const { $useCart } = useNuxtApp();

interface DocumentGroup {
  name: string;
  type: DocumentType;
  documents: PartialDocument[];
}

const countOccurrences = (arr: string[]) => {
  let occurrences = new Map<string, number>();

  arr.forEach((elem) =>
    occurrences.set(elem, 1 + (occurrences.get(elem) ?? 0))
  );

  // Sort in descending order
  return new Map([...occurrences.entries()].sort((a, b) => b[1] - a[1]));
};

const groupedDocuments: ComputedRef<DocumentGroup[]> = computed(() => {
  let groups: DocumentGroup[] = [];

  const documentsAsArray = [...$useCart.get().value.documents].map(
    (doc) => doc[1]
  );

  let writtenDocuments = documentsAsArray.filter(
    (doc) =>
      doc.type == DocumentType.WrittenExam ||
      doc.type == DocumentType.WrittenMock
  );
  let oralDocuments = documentsAsArray.filter(
    (doc) =>
      doc.type == DocumentType.OralExam || doc.type == DocumentType.OralReexam
  );

  // Add a group containing all written and mock exams
  if (writtenDocuments.length != 0) {
    // The group name is a combination of all lecture names
    const groupName = getCombinedNameString(
      writtenDocuments.flatMap((doc) => doc.lectures)
    );

    groups.push({
      name: groupName,
      type: DocumentType.WrittenExam,
      documents: writtenDocuments,
    });
  }

  let oralDocumentCounts = countOccurrences(
    oralDocuments.flatMap((doc) => doc.lectures).map((lec) => lec.displayName)
  );

  for (const lecture of oralDocumentCounts.keys()) {
    // Split the list of oral documents in two parts based on whether they belong to 'lecture' or not
    const [hasLecture, rest] = oralDocuments.reduce<
      [PartialDocument[], PartialDocument[]]
    >(
      (result, document: PartialDocument) => {
        result[
          document.lectures.map((lec) => lec.displayName).includes(lecture)
            ? 0
            : 1
        ].push(document);
        return result;
      },
      [[], []]
    );

    if (hasLecture.length == 0) continue;

    groups.push({
      name: lecture,
      type: DocumentType.OralExam,
      documents: hasLecture,
    });

    oralDocuments = rest;
  }

  return groups.sort((group1, group2) => {
    // Sort groups based on type (written first)
    if (
      group1.type == DocumentType.WrittenExam &&
      group2.type == DocumentType.OralExam
    ) {
      return -1;
    } else if (
      group1.type == DocumentType.OralExam &&
      group2.type == DocumentType.WrittenExam
    ) {
      return 1;
    } else {
      // Both written or both oral, sort based on name
      return group1.name <= group2.name ? -1 : 1;
    }
  });
});
</script>
