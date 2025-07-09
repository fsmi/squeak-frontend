<template>
  <v-chip-group
    v-if="selectedFaculty === undefined && selectOnUndefined"
    v-model="selectedFaculty"
    color="primary"
  >
    <v-chip
      v-for="{ id, displayName } in useFaculties().data"
      :key="id"
      :text="displayName"
      :value="id"
    />
  </v-chip-group>
  <slot v-if="!isAwaiting" :faculty="selectedFaculty" />
</template>
<script
  setup
  lang="ts"
  generic="K extends KeysOfType<Faculty['displayName'] | undefined>"
>
import type { Faculty } from "@/model/generated/graphql";
import { useFaculties } from "@/stores/faculties";
import { usePreferences, type KeysOfType } from "@/stores/preferences";
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";

const {
  preferenceKey = "examRequest.defaultFaculty",
  redirectOnError = false,
  selectOnUndefined = true,
} = defineProps<{
  preferenceKey?: K | null;
  redirectOnError?: boolean;
  selectOnUndefined?: boolean;
}>();

const $route = useRoute();
const $preferences = usePreferences();
const params = computed(
  () =>
    $route.params as {
      faculty: string;
    },
);
const $router = useRouter();

const isAwaiting = ref(true);
const selectedFaculty = ref<Faculty["id"]>();
const faculty = computed(() =>
  preferenceKey === null
    ? undefined
    : ($preferences[`${preferenceKey}.value`] ?? params.value.faculty),
);

onMounted(async () => {
  const match = await useFaculties()
    .finished.then((faculties) => {
      if (
        faculty.value === undefined ||
        faculty.value === "" ||
        faculties.length === 0
      ) {
        return true;
      } else {
        return faculties.find(
          ({ displayName }) =>
            displayName.toLocaleLowerCase() ===
            faculty.value?.toLocaleLowerCase(),
        );
      }
    })
    .catch(() => undefined);
  isAwaiting.value = false;
  if (redirectOnError && match === undefined) {
    $router.push("/error");
  }
  selectedFaculty.value =
    faculty.value === "" || match === true ? undefined : match?.id;
});
</script>
