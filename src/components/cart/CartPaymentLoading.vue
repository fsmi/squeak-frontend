<template>
  <v-container>
    <v-row v-if="loading">
      <v-col>
        <v-progress-circular indeterminate />
      </v-col>
    </v-row>
    <v-row v-if="errors && errors.length > 0">
      <v-col cols="12">{{
        $t("cart.print.paymentProcessing.failedText")
      }}</v-col>
      <v-col cols="12">
        <v-list>
          <v-alert
            v-for="(error, index) in errors"
            :key="index"
            type="error"
            variant="tonal"
            density="comfortable"
          >
            <div class="d-flex mt-n1 justify-space-between align-center">
              <div class="font-weight-medium">
                <template v-if="'__typename' in error">
                  {{ error.errorCode }}
                </template>
                <template v-else>
                  {{ error.name }}
                </template>
              </div>
            </div>

            <div class="mt-2">
              <template v-if="'__typename' in error">
                {{ error.msg }}
              </template>
              <template v-else>
                {{ error.message }}
              </template>
            </div>
          </v-alert>
        </v-list>
      </v-col>
    </v-row>
  </v-container>
</template>
<script lang="ts" setup>
import type { PrintDocumentsMutationErrors } from "@/stores/cart/printCartMutation";

const props = defineProps<{
  loading: boolean;
  errors?: PrintDocumentsMutationErrors[];
}>();
</script>
