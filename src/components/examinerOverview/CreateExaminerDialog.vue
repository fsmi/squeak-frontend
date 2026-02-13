<template>
  <v-dialog max-width="800">
    <template #activator="{ props: _props }">
      <slot name="activator" :props="_props" />
    </template>
    <template #default="{ isActive }">
      <v-card :title="$t('examinerAdministration.createExaminerTitle')">
        <v-card-text>
          <v-form>
            <v-container>
              <v-row>
                <v-col cols="12">
                  <TextForm
                    :text="model.name"
                    :label="$t(`examinerAdministration.name.label`)"
                    :tooltip="$t(`examinerAdministration.name.tooltip`)"
                    variant="outlined"
                    @update:model-value="model.name = $event"
                  />
                </v-col>
                <v-col cols="12">
                  <TextForm
                    :text="model.prename"
                    :label="$t(`examinerAdministration.prename.label`)"
                    :tooltip="$t(`examinerAdministration.prename.tooltip`)"
                    variant="outlined"
                    @update:model-value="model.prename = $event"
                  />
                </v-col>
                <v-col cols="12">
                  <TextForm
                    :text="model.institute"
                    :label="$t(`examinerAdministration.institute.label`)"
                    :tooltip="$t(`examinerAdministration.institute.tooltip`)"
                    variant="outlined"
                    @update:model-value="model.institute = $event"
                  />
                </v-col>
                <v-col cols="12">
                  <CheckboxForm
                    v-model="model.validated"
                    :label="$t(`examinerAdministration.validated.label`)"
                    :tooltip="$t(`examinerAdministration.validated.tooltip`)"
                  />
                </v-col>
              </v-row>
            </v-container>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-btn
            :text="$t('examinerAdministration.createExaminerButton')"
            :disabled="
              model.name === undefined &&
              ((!model.validated && $auth[Permission.CreateUnvalidatedData]) ||
                (model.validated && $auth[Permission.CreateData]))
            "
            @click="
              async () => {
                $examiners.create({
                  data: {
                    name: model.name!!,
                    prename: model.prename,
                    institute: model.institute,
                  },
                  validated: model.validated,
                });
                isActive.value = false;
              }
            "
          />
        </v-card-actions>
      </v-card>
    </template>
  </v-dialog>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { useExaminers } from "@/stores/examiners";
import TextForm from "../form/TextForm.vue";
import CheckboxForm from "../form/CheckboxForm.vue";
import { Permission, type Examiner } from "@/model/generated/graphql";
import { useAuth } from "@/stores/auth";

const $auth = useAuth();
const props = defineProps<Partial<Examiner>>();
const model = ref({
  name: props.name ?? "",
  prename: props.prename ?? "",
  institute: props.institute ?? "",
  validated: props.validated ?? false,
});

const $examiners = useExaminers();
</script>
