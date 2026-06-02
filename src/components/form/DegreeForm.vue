<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-row>
      <v-col :cols="12" :sm="6">
        <v-combobox
          v-model="kindModel"
          :hide-details="hideDetails"
          :label="label ?? $t(`form.degreeKind`)"
          variant="outlined"
          chips
          :density="undefined"
          :items="degreeKinds"
          v-bind="$attrs"
          @update:model-value="update()"
        />
      </v-col>
      <v-col :cols="12" :sm="6">
        <v-combobox
          v-model="programmModel"
          :hide-details="hideDetails"
          :label="label ?? $t(`form.degreeProgram`)"
          variant="outlined"
          chips
          :density="undefined"
          :items="degreePrograms"
          v-bind="$attrs"
          @update:model-value="update()"
        />
      </v-col>
    </v-row>
  </div>
</template>
<script setup lang="ts">
import { degreeKinds, degreePrograms } from "@/config/constants";
import { ref } from "vue";

const props = defineProps<{
  kind?: string;
  programm?: string;
  label?: string;
  tooltip?: string;
  hideDetails?: boolean | "auto";
}>();
const kindModel = ref(props.kind);
const programmModel = ref(props.programm);

const emit = defineEmits<{
  (e: "update:degree", v: string): void;
}>();

const update = () => {
  if (
    kindModel.value !== undefined &&
    programmModel.value !== undefined &&
    kindModel.value.trim() !== "" &&
    programmModel.value.trim() !== ""
  ) {
    emit(
      "update:degree",
      `${kindModel.value.trim()} ${programmModel.value.trim()}`,
    );
  }
};
</script>
