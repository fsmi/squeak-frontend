import { graphql } from "@/model/generated";
import type { Faculty } from "@/model/generated/graphql";
import { useQuery } from "@/utils/Apollo";
import { defineStore } from "pinia";
import { ref } from "vue";

const query = useQuery(
  graphql(`
    query faculties {
      faculties {
        displayName
        id
      }
    }
  `),
);

export const useFaculties = defineStore({
  id: "faculties",
  state: () => {
    const data = ref<Faculty[]>([]);
    query.onResult((result) => {
      data.value = [...result.data.faculties];
    });
    query.start();
    return {
      data,
    };
  },
  actions: {
    refetch() {
      query.refetch();
    },
  },
});
