<template>
  <v-navigation-drawer
    v-model="logger.open.value"
    location="end"
    width="450"
    temporary
  >
    <template #prepend>
      <div class="pa-2">
        <v-chip-group
          v-model="logFilter"
          selected-class="text-primary"
          multiple
          variant="flat"
          color="secondary"
        >
          <v-chip value="error">
            {{ $t("logView.filters.error") }}
          </v-chip>
          <v-chip value="warn">{{ $t("logView.filters.warning") }}</v-chip>
          <v-chip value="info">{{ $t("logView.filters.info") }}</v-chip>
          <v-chip value="debug">{{ $t("logView.filters.debug") }}</v-chip>
        </v-chip-group>
      </div>

      <v-divider />
    </template>
    <template #append>
      <v-divider />

      <v-btn
        :prepend-icon="mdiSend"
        class="text-on-primary ma-2"
        base-color="primary"
        :to="`/report`"
      >
        {{ $t("logView.reportAll") }}
      </v-btn>
      <v-btn
        :prepend-icon="mdiTrashCan"
        class="text-on-primary ma-2"
        base-color="primary"
        @click="() => logger.clear()"
      >
        {{ $t("logView.clear") }}
      </v-btn>
    </template>

    <v-expansion-panels
      v-if="logger.open.value"
      variant="accordion"
      class="pa-2"
      :elevation="0"
    >
      <v-alert
        v-if="logs.length === 0"
        class="ma-2"
        type="success"
        variant="tonal"
      >
        {{ $t("logView.noEntries") }}
      </v-alert>
      <v-virtual-scroll v-else :items="logs" height="100vh" :item-height="200">
        <template #default="{ item: { index, entry: log } }">
          <v-expansion-panel>
            <v-expansion-panel-title class="ma-0 pa-2">
              <template #actions />
              <template #default="{ expanded }">
                <v-list-item class="pa-0 w-100">
                  <template #prepend>
                    <v-chip
                      :prepend-icon="levelIcon[log.level]"
                      size="x-small"
                      :color="levelColor[log.level]"
                      variant="tonal"
                      class="me-4"
                    >
                      {{ log.level }}
                    </v-chip>
                  </template>
                  <v-list-item-title>
                    <span class="text-body-2 text-truncate">{{
                      log.message
                    }}</span>
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    <span class="text-caption text-medium-emphasis">
                      {{ log.tag }} &centerdot;
                      {{ formatDateTime(log.timestamp) }}
                    </span>
                  </v-list-item-subtitle>
                  <template #append>
                    <v-spacer />
                    <v-icon
                      class="animate"
                      :icon="mdiChevronDown"
                      :class="expanded ? 'rotate' : ''"
                    />
                  </template>
                </v-list-item>
              </template>
            </v-expansion-panel-title>

            <v-expansion-panel-text>
              <v-list density="compact">
                <v-list-item>
                  <template #prepend>
                    <strong>{{ $t("logView.tag") }}</strong>
                  </template>
                  <template #append>
                    {{ log.tag }}
                  </template>
                </v-list-item>

                <v-list-item>
                  <template #prepend>
                    <strong>{{ $t("logView.time") }}</strong>
                  </template>
                  <template #append>
                    {{ formatDateTime(log.timestamp) }}
                  </template>
                </v-list-item>

                <v-list-item>
                  <template #prepend>
                    <strong>{{ $t("logView.level") }}</strong>
                  </template>
                  <template #append>
                    <v-chip
                      size="small"
                      :color="levelColor[log.level]"
                      variant="tonal"
                    >
                      {{ log.level }}
                    </v-chip>
                  </template>
                </v-list-item>
              </v-list>

              <div v-if="log.error" class="mt-4">
                <div class="text-subtitle-2 mb-1">
                  {{ $t("logView.errorMessage") }}
                </div>

                <v-alert density="compact" type="error" variant="tonal" s>
                  {{ log.error.message }}
                </v-alert>
              </div>

              <div class="mt-4">
                <div class="text-subtitle-2 mb-1">
                  {{ $t("logView.message") }}
                </div>

                <v-card variant="outlined" class="pa-2 overflow-x-scroll">
                  <pre class="text-caption mb-0">{{ log.message }}</pre>
                </v-card>
              </div>

              <div v-if="log.source" class="mt-4">
                <div class="text-subtitle-2 mb-1">
                  {{ $t("logView.source") }}
                </div>

                <v-card
                  variant="outlined"
                  class="pa-2 text-caption overflow-x-scroll"
                >
                  {{ log.source.file }}
                  <template v-if="log.source.line">
                    :{{ log.source.line }}
                  </template>
                </v-card>
              </div>

              <div v-if="Object.keys(log.other ?? {}).length > 0" class="mt-4">
                <div class="text-subtitle-2 mb-1">
                  {{ $t("logView.other") }}
                </div>

                <v-card variant="outlined" class="pa-2 overflow-x-scroll">
                  <pre class="text-caption mb-0">{{
                    JSON.stringify(log.other)
                  }}</pre>
                </v-card>
              </div>

              <div v-if="log.stacktrace?.length" class="mt-4 overflow-x-scroll">
                <div class="text-subtitle-2 mb-1">
                  {{ $t("logView.stacktrace") }}
                </div>

                <v-card variant="outlined" class="pa-2 overflow-x-scroll">
                  <pre class="text-caption mb-0">{{
                    formatStacktrace(log.stacktrace)
                  }}</pre>
                </v-card>
              </div>

              <div class="d-flex justify-end ga-2 mt-4">
                <v-btn
                  :prepend-icon="mdiSend"
                  color="primary"
                  :to="{ path: `/report`, query: { index } }"
                >
                  {{ $t("logView.report") }}
                </v-btn>
              </div>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </template>
      </v-virtual-scroll>
    </v-expansion-panels>
  </v-navigation-drawer>
</template>
<script setup lang="ts">
import { logger, type LogLevel } from "@/stores/logging";
import { toCustomLocaleDateTimeString } from "@/utils/Locale";
import {
  mdiAlert,
  mdiAlertCircle,
  mdiBug,
  mdiChevronDown,
  mdiInformation,
  mdiSend,
  mdiTrashCan,
} from "@mdi/js";
import { DateTime } from "luxon";
import { computed, ref } from "vue";

const logFilter = ref<string[]>([]);
const logs = computed(() => {
  let i = 0;
  const enumerated = logger.logs.value
    .map((entry) => ({ index: i++, entry }))
    .reverse();
  if (logFilter.value.length === 0) {
    return enumerated;
  }
  return enumerated.filter(({ entry }) =>
    logFilter.value.includes(entry.level),
  );
});
const formatDateTime = (time: DateTime) => {
  if (time === undefined || !time.isValid || time.toJSDate === undefined) {
    return;
  }
  if (time.day == DateTime.now().day) {
    return toCustomLocaleDateTimeString(time.toJSDate(), {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } else {
    toCustomLocaleDateTimeString(time.toJSDate(), {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }
};

const levelColor: { [level in LogLevel]: string } = {
  error: "error",
  warn: "warning",
  info: "info",
  debug: "grey",
};

const levelIcon: { [level in LogLevel]: string } = {
  error: mdiAlertCircle,
  warn: mdiAlert,
  info: mdiInformation,
  debug: mdiBug,
};

function formatStacktrace(stacktrace?: StackTrace.StackFrame[]): string {
  if (!stacktrace?.length) {
    return "No stacktrace available.";
  }

  return stacktrace
    .map((frame, index) => {
      const fn = frame.functionName || "<anonymous>";
      const file = frame.fileName || "<unknown>";
      const line = frame.lineNumber ?? "?";
      const column = frame.columnNumber ?? "?";

      return `${index + 1}. ${fn}\n    at ${file}:${line}:${column}`;
    })
    .join("\n");
}
</script>
