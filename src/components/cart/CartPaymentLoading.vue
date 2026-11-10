<template>
  <v-container>
    <v-row>
      <v-col v-if="loading" cols="12">
        <v-progress-circular indeterminate />
      </v-col>
      <template v-else-if="props.finished && (errors ?? []).length == 0">
        <v-col cols="12">
          <v-alert type="success" variant="tonal" density="comfortable">
            <div class="d-flex mt-n1 justify-space-between align-center">
              <div class="font-weight-medium">
                {{ $t("cart.print.paymentProcessing.successfull") }}
              </div>
            </div>
          </v-alert>
        </v-col>
        <v-col cols="12">
          {{
            $t("cart.print.paymentProcessing.willCloseInText", {
              seconds: Math.round(remainingTime / 1000),
            })
          }}
          <v-progress-linear :model-value="countdown" :max="duration" />
        </v-col>
      </template>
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
import { nextTick, onUnmounted, ref, toRefs, watch } from "vue";
import { useI18n } from "vue-i18n";

const { t: $t } = useI18n();

const props = defineProps<{
  loading: boolean;
  errors?: PrintDocumentsMutationErrors[];
  finished?: () => void;
}>();

const duration = 5000;
const interval = 250;
const countdown = ref(duration);
const remainingTime = ref(duration);
const job = ref();

watch(toRefs(props).loading, async () => {
  if (!props.loading && props.finished && (props.errors ?? []).length === 0) {
    countdown.value = duration;
    await nextTick();
    const startTime = performance.now();
    setInterval(() => {
      remainingTime.value = Math.max(
        duration - (performance.now() - startTime),
        0,
      );
    }, interval);
    job.value = setTimeout(() => props.finished!(), duration);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        countdown.value = 0;
      });
    });
  }
});
onUnmounted(() => {
  if (job.value !== undefined) {
    clearTimeout(job.value);
  }
});
</script>
<style scoped>
:deep(.v-progress-linear__determinate) {
  transition: width 5s linear !important;
}
</style>
