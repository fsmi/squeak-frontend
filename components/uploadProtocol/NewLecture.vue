<template>
    <v-dialog :model-value="modelValue" @update:model-value="emit('update:modelValue', $event)" max-width="1000">
      <v-card
        :variant="mobile ? 'flat' : 'elevated'"
        :class="{
          'rounded-lg': !mobile,
        }"
        class="pa-2"
      >
        <v-card-title class="text-center text-primary">
          {{ $t("uploadProtocol.newLectureTitle") }}
        </v-card-title>
        <v-card-text>
          <v-form class="v-row ma-0 pa-0">
            <v-text-field
              v-model="newLectureName"
              variant="outlined"
              class="v-col-12"
              :label="$t('uploadProtocol.newLectureName')"
            >
            </v-text-field>
            <v-select
              v-model="selectedFaculty"
              variant="outlined"
              class="v-col-12"
              :label="$t('uploadProtocol.selectFaculty')"
              :items="faculties"
              item-title="displayName"
              return-object
            ></v-select>
            <v-col cols="12" class="d-flex justify-end">
              <v-btn class="mr-2" variant="tonal" @click="close">{{
                $t("general.cancel")
              }}</v-btn>
              <v-btn
                variant="flat"
                color="primary"
                :disabled="!inputValid"
                @click="saveAndClose"
                >{{ $t("general.confirm") }}</v-btn
              >
            </v-col>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>
  </template>
  <script setup lang="ts">
  import { Ref } from "vue";
  import { useDisplay } from "vuetify";
  import { graphql } from "~/model/generated";
  
  const props = defineProps<{
    modelValue: boolean;
  }>();
  
  const emit = defineEmits<{
    (
      e: "newLecture",
      lecture: {
        name: string;
        facultyId: string;
      }
    ): void;
    (e: "update:modelValue", value: boolean): void;
  }>();
  
  const { mobile } = useDisplay();
  
  const FacultyQuery = graphql(`
    query facultyQuery {
      faculties {
        displayName
        id
      }
    }
  `);
  
  const { result } = useQuery(FacultyQuery);
  
  const faculties = computed(() => {
    if (result.value !== undefined) {
      return result.value.faculties;
    }
    return [];
  });
  
  
  const selectedFaculty: Ref<{ displayName: string; id: string } | undefined> =
    ref(undefined);
  const newLectureName: Ref<string> = ref("");
  
  function close() {
    emit("update:modelValue", false)
    selectedFaculty.value = undefined;
    newLectureName.value = "";
  }
  
  function saveAndClose() {
    if (selectedFaculty.value !== undefined) {
      emit("newLecture", {
        name: newLectureName.value,
        facultyId: selectedFaculty.value.id,
      });
      close();
    }
  }
  
  const inputValid = computed(() => {
    return selectedFaculty.value !== undefined && newLectureName.value !== "";
  });
  </script>
  
  <style scoped></style>
  