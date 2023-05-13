<template>
  <v-icon color="primary" :icon="mdiPlus" @click="dialogOpen = true"></v-icon>
  <v-dialog v-model="dialogOpen" max-width="1000">
    <v-card
      :variant="mobile ? 'flat' : 'elevated'"
      :class="{
        'rounded-lg': !mobile,
      }"
      class="pa-2"
    >
      <v-card-title class="text-center text-primary">
        {{ $t("uploadProtocol.newExaminerTitle") }}
      </v-card-title>
      <v-card-text>
        <v-form class="v-row ma-0 pa-0">
          <v-text-field
            v-model="newExaminerPrename"
            variant="outlined"
            class="v-col-12"
            :label="$t('uploadProtocol.newExaminerPrename')"
          ></v-text-field
          ><v-text-field
            v-model="newExaminerName"
            variant="outlined"
            class="v-col-12"
            :label="$t('uploadProtocol.newExaminerName')"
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
import { mdiPlus } from "@mdi/js";
import { Ref } from "vue";
import { useDisplay } from "vuetify";
import { graphql } from "~/model/generated";

const emit = defineEmits<{
  (
    e: "newExaminer",
    examiner: {
      name: string;
      prename: string;
      facultyId: string;
    }
  ): void;
}>();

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

const { mobile } = useDisplay();

const dialogOpen: Ref<boolean> = ref(false);

const selectedFaculty: Ref<{ name: string; id: string } | undefined> =
  ref(undefined);
const newExaminerName: Ref<string> = ref("");
const newExaminerPrename: Ref<string> = ref("");

function close() {
  dialogOpen.value = false;
  selectedFaculty.value = undefined;
  newExaminerName.value = "";
  newExaminerPrename.value = "";
}

function saveAndClose() {
  if (selectedFaculty.value !== undefined) {
    emit("newExaminer", {
      name: newExaminerName.value,
      prename: newExaminerPrename.value,
      facultyId: selectedFaculty.value.id,
    });
    close();
  }
}

const inputValid = computed(() => {
  return (
    selectedFaculty.value !== undefined &&
    newExaminerName.value !== "" &&
    newExaminerPrename.value !== ""
  );
});
</script>

<style scoped></style>
