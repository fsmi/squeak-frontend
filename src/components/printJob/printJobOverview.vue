<template>
  <v-card elevation="5" class="pa-1 rounded-lg">
    <v-expansion-panels elevation="0">
      <v-expansion-panel>
        <v-expansion-panel-title
          class="font-weight-bold d-flex justify-space-between text-h5"
          style="font-size: large"
        >
          {{ $t("printJobs.label") }}
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <v-list
            mobile-pagination
            :items-per-page-label="'printJobs.itemsPerPageLabel'"
          >
            <!-- <template #loading>
              <v-skeleton-loader
                v-for="i in 5"
                :key="i"
                type="list-item-two-line"
              />
            </template> -->
            <template v-if="printJobs.length === 0">
              <v-list-item :title="$t('printJobs.noPrintJobAvailable')" />
            </template>
            <v-list-item v-for="job in printJobs" :key="job.id">
              <v-list-item-title>
                <div class="d-flex align-center justify-space-between">
                  <span>
                    {{
                      jobData[job.id].tag +
                      ` &centerdot; ` +
                      jobData[job.id].time +
                      `&centerdot; ${jobData[job.id].price}`
                    }}
                  </span>

                  <v-chip
                    :color="printJobStateColor[job.state]"
                    size="x-small"
                    label
                  >
                    {{ job.state }}
                  </v-chip>
                </div>
              </v-list-item-title>

              <v-list-item-subtitle class="mt-2">
                <v-row>
                  <v-col v-if="jobData[job.id].progressBar" cols="12">
                    <!-- :indeterminate="jobData[job.id].indeterminate" -->
                    <!-- :model-value="jobData[job.id].pagesPrinted" -->
                    <v-progress-linear
                      indeterminate
                      :color="printJobStateColor[job.state]"
                      :max="job.numPages"
                      height="5"
                      rounded
                    />

                    <span>
                      {{ jobData[job.id].pagesPrinted }} / {{ job.numPages }}
                    </span>
                  </v-col>
                  <!-- print queue management is currently not supported by cups implementation -->
                  <!-- <v-col
                    v-if="
                      jobData[job.id].indeterminate &&
                      (jobData[job.id].reason || jobData[job.id].message)
                    "
                  >
                    <span>
                      {{ jobData[job.id].reason ?? "" }}
                    </span>
                    <span>
                      {{ jobData[job.id].message ?? "" }}
                    </span>
                  </v-col> -->
                  <v-col>
                    <span>
                      {{ jobData[job.id].lectures }}
                    </span>
                  </v-col>
                  <v-col>
                    <!-- print queue management is currently not supported by cups implementation -->
                    <!-- <v-btn
                      icon="mdi-close-circle-outline"
                      color="error"
                      variant="text"
                      size="small"
                    /> -->
                    <v-btn
                      :prepend-icon="mdiCheckCircleOutline"
                      variant="text"
                      :text="$t('printJobs.MarkPrintJobButtonAsFinished')"
                      size="small"
                      @click="$printJobs.markFinished(job.id)"
                    />
                  </v-col>
                  <v-col>
                    <v-btn
                      color="success"
                      variant="text"
                      :text="$t('printJobs.finalizePrintJobButton')"
                      @click="$printJobs.finalize(job.id)"
                    />
                  </v-col>
                </v-row>
              </v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-card>
</template>

<script setup lang="ts">
import { PrintJobState } from "@/model/generated/graphql";
import {
  getCombinedNameString,
  moneyValueToString,
} from "@/utils/DataParsingService";

import { storeToRefs } from "pinia";
import {
  usePrintJobs,
  type PrintJob,
  type PrintJobProgressData,
} from "@/stores/printJob";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { mdiCheckCircleOutline } from "@mdi/js";

const { d: $d } = useI18n();
const $printJobs = usePrintJobs();

const printJobs = storeToRefs($printJobs).data;
const printJobProgressData = storeToRefs($printJobs).progressData;

type PrintJobStateData = {
  tag: string;
  price: string;
  progressBar: boolean;
  indeterminate: boolean;
  time: string;
  lectures: string;
} & PrintJobProgressData;
const jobData = computed<{ [job: PrintJob["id"]]: PrintJobStateData }>(() => {
  return printJobs.value.reduce(
    (acc, job) => ({
      ...acc,
      [job.id]: {
        tag: job.transactions.find((t) => t.associatedTag)?.associatedTag ?? "",
        price: moneyValueToString(
          job.transactions.reduce((acc, cur) => acc + cur.value, 0),
        ),
        progressBar:
          [
            PrintJobState.Processing,
            PrintJobState.Pending,
            PrintJobState.Held,
            PrintJobState.Stopped,
          ].findIndex((s) => s === job.state) > 0,
        indeterminate:
          [
            PrintJobState.Pending,
            PrintJobState.Held,
            PrintJobState.Stopped,
          ].findIndex((s) => s === job.state) > 0,
        time: $d(new Date(job.created), "long"),
        lectures: getCombinedNameString(
          job.documents.flatMap(({ lectures }) => lectures),
        ),
        ...printJobProgressData.value[job.id],
      },
    }),
    {},
  );
});

const printJobStateColor: { [state in PrintJobState]: string } = {
  ABORTED: "",
  CANCELLED: "",
  FINISHED: "",
  WAITING: "",
  UNKNOWN: "",
  PENDING: "",
  PROCESSING: "",
  HELD: "",
  STOPPED: "",
};
</script>
