import { graphql } from "@/model/generated";
import type { Faculty } from "@/model/generated/graphql";
import { useQueryResult } from "@/utils/ResultWrapper";
import { useQuery } from "@vue/apollo-composable/compat";
import { defineStore } from "pinia";
import { computed, ref } from "vue";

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

  let finish: (() => void) | undefined = undefined;
  let _error: (() => void) | undefined = undefined;
  const finished = new Promise<Faculty[]>((resolve, reject) => {
    finish = () => resolve(data.value);
    _error = () => reject();
    return undefined;
  });
  useQueryResult(query, (result) => {
    if (result.faculties) {
      debug("FacultyStore", "Succesfully fetched faculties", result);
      data.value = [...result.faculties];
      finish!();
    } else {
      error("FacultyStore", "Failed while fetching faculties", result);
      _error!();
    }
  });
  query.start();

  const byId = computed(() =>
    Object.fromEntries(data.value.map((value) => [value.id, value])),
  );

  return { data, refetch: query.refetch, finished, byId };
});
