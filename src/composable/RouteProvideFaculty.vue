<template>
  <v-row class="d-flex align-center">
    <slot
      name="prepend-header"
      :faculty="selectedFaculty"
      :update-faculty="
        (faculty: Faculty['id'] | undefined) => (selectedFaculty = faculty)
      "
    />
    <v-btn-group v-if="selectedFaculty === undefined && selectOnUndefined">
      <v-btn
        v-for="{ id, displayName } in useFaculties().data"
        :key="id"
        :text="displayName"
        @click="
          () => {
            selectedFaculty = id;
            if (redirectOnSelectTo) {
              $router.push(redirectOnSelectTo(selectedFaculty));
            }
          }
        "
      />
    </v-btn-group>
    <slot name="append-header" :faculty="selectedFaculty" />
  </v-row>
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
import { storeToRefs } from "pinia";
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";

const {
  preferenceKey,
  redirectOnError = false,
  selectOnUndefined = true,
  redirectOnSelectTo = undefined,
} = defineProps<{
  preferenceKey: K;
  redirectOnError?: boolean;
  selectOnUndefined?: boolean;
  redirectOnSelectTo?: (
    faculty: Faculty["id"],
  ) => Parameters<typeof $router.push>[0];
}>();
const selectedFaculty = defineModel<Faculty["id"]>({ required: false });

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
const facultyPref = storeToRefs($preferences)[`${preferenceKey}.value`];
const faculty = computed(() =>
  preferenceKey === null ? undefined : params.value.faculty,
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
      } else if (facultyPref.value !== undefined) {
        return faculties.find(({ id }) => faculty.value === id);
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
