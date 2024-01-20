import { getDocumentData } from "@/utils/ViewDocument";
import { computedAsync } from "@vueuse/core";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useFilePreview = defineStore({
  id: "filePreview",
  state: () => ({
    file: ref(undefined as string | undefined | null),
  }),
  actions: {
    preview(file: string | undefined | null) {
      console.log("previewing", file);
      this.file = file;
    },
  },

  getters: {
    data: ({ file }) => {
      return computedAsync(() => {
        if (file !== undefined && file !== null) {
          return getDocumentData(file);
        } else {
          return undefined;
        }
      });
    },
  },
});
