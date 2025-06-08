import { defineAsyncComponent, type Component } from "vue";

// Load all MetadataForm* components into modules
const modules: Record<string, () => Promise<Component>> =
  import.meta.glob<Component>("@/components/metadataForm/MetadataForm*.vue");

/**
 * Map modules to their corresponding key received by the server.
 * Currently^(tm) the server defines the metadata using keys in lower_snake_case.
 * This is a mapping to get the associated components by indexing with the server defined key.
 * To achieve this, the key returned by import.meta.glob (the absolute path) has to be stripped to the key,
 *   and then the key needs to be turned into lower_snake_case from PascalCase.
 *
 * @example '@/components/metadataForm/MetadataFormThisIsTheKeyInPascalCase.vue' is mapped to 'this-is-the-key-in-pascal-case'
 */
export const metadataFormComponents: Record<string, () => Promise<Component>> =
  Object.fromEntries(
    Object.entries(modules).map(([key, value]) => {
      const _key = (key.match(/.*\/MetadataForm(.*)\.vue/) ?? [])[1];
      if (_key) {
        return [
          // Perform the casing translation
          _key
            .split(/(?=[A-Z])/)
            .join("_")
            .toLowerCase(),
          defineAsyncComponent(value),
        ];
      }
      return [];
    }),
  );
