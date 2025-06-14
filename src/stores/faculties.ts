import { graphql } from "@/model/generated";
import type { Faculty } from "@/model/generated/graphql";
import { useQueryResult } from "@/utils/ResultWrapper";
import { useQuery } from "@vue/apollo-composable";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useFaculties = defineStore("faculties", () => {
  // Using a setup store allows using setup-composables like useQuery
  // without loosing 'context', e.g. keeping onResult callback live
  const data = ref<Faculty[]>([]);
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
  useQueryResult(query, (result) => {
    debug("FacultyStore", "Succesfully fetched faculties", result);
    data.value = [...result.faculties];
  });
  query.start();
  return { data, refetch: query.refetch };
});
