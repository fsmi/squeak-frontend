import { DocumentType } from "@/model/generated/graphql";
import type { PerDocument } from "@/utils/DocumentType";
import { getDocumentMetadata } from "@/utils/Metadata";
import type { Metadata } from "@/utils/MetadataOperation";
import { defineStore } from "pinia";
import { readonly, ref, toRaw } from "vue";

function deepFreeze<T>(obj: T): T {
  Object.freeze(obj);

  Object.values(obj as object).forEach((value) => {
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
      deepFreeze(value);
    }
  });

  return obj;
}

export const useMetadata = defineStore("metadata", () => {
  const promises = Object.values(DocumentType).map((type) =>
    getDocumentMetadata(type),
  );
  const definitions = ref<PerDocument<Metadata[]>>(
    {} as PerDocument<Metadata[]>,
  );
  const definitionsByKey = ref<PerDocument<{ [key: string]: Metadata }>>(
    {} as PerDocument<{ [key: string]: Metadata }>,
  );
  Promise.all(promises).then((results) => {
    results.forEach(({ metadata: mdata, documentType }) => {
      // We never want to change anything on these definitions
      // Therefore we freeze the object deeply to prevent any changes
      // Will throw an error if mutated.
      // Otherwise one could investigate many, many hours to find the bug
      // to be caused by some accidental mutation in a nested component...
      definitions.value[documentType] = deepFreeze(mdata);
      const byKey = mdata.reduce(
        (acc, cur) => ({ ...acc, [cur.key]: cur }),
        {},
      );
      definitionsByKey.value[documentType] = deepFreeze(byKey);
    });
  });

  function metadata(documentType: DocumentType) {
    if (!(documentType in definitions.value)) {
      return undefined;
    }
    return structuredClone(toRaw(definitions.value[documentType]));
  }

  function allMetadata() {
    return structuredClone(toRaw(definitions.value));
  }

  function metadataByKey(documentType: DocumentType, key: string) {
    if (!(documentType in definitionsByKey.value)) {
      return undefined;
    }
    return structuredClone(toRaw(definitionsByKey.value[documentType][key]));
  }

  function allMetadataByKey(documentType: DocumentType) {
    if (!(documentType in definitionsByKey.value)) {
      return undefined;
    }
    return structuredClone(toRaw(definitionsByKey.value[documentType]));
  }

  return {
    definitions: readonly(definitions),
    metadata,
    allMetadata,
    metadataByKey,
    allMetadataByKey,
  };
});
