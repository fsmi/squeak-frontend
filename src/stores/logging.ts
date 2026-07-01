import { useSessionStorage } from "@vueuse/core";
import { DateTime } from "luxon";
import StackTraceGPS from "stacktrace-gps";
import StackTrace from "stacktrace-js";
import { ref } from "vue";
import { usePreferences } from "./preferences";

export type LogLevel = "info" | "warn" | "error" | "debug";

export type SourceSpan = {
  file: string;
  line: number;
  function: string;
};

export type Trace = {
  source: SourceSpan;
  stacktrace?: StackTrace.StackFrame[];
};

export type LogEntry = {
  level: LogLevel;
  tag: string;
  message: string;
  timestamp: DateTime;
  other?: object;
  source?: SourceSpan;
  error?: Error;
  stacktrace?: StackTrace.StackFrame[];
  version?: {
    commit?: string;
    version?: string;
  };
};

export async function getTrace(stackLevel = 3): Promise<Trace | undefined> {
  const trace = await StackTrace.get().then((frames) => {
    const frame = frames[stackLevel] || frames[frames.length - 1];
    if (
      frame.functionName === undefined ||
      frame.fileName === undefined ||
      frame.lineNumber === undefined
    ) {
      return undefined;
    }
    return { frame, frames };
  });

  if (trace === undefined) {
    return undefined;
  }

  const { frame, frames } = trace;

  return new StackTraceGPS()
    .pinpoint(frame as unknown as StackFrame)
    .then((frame) => {
      if (
        frame.functionName === undefined ||
        frame.fileName === undefined ||
        frame.lineNumber === undefined
      ) {
        return undefined;
      }
      return {
        source: {
          file: frame.fileName,
          line: frame.lineNumber,
          function: frame.functionName,
        },
        stacktrace: frames,
      };
    });
}

const preferences = () => {
  const pref = usePreferences();
  if (pref?.get === undefined) {
    return undefined;
  } else {
    return pref;
  }
};

function shouldLog(level: LogLevel): boolean {
  const $preferences = preferences();
  const requestedLevel: LogLevel =
    ($preferences
      ? $preferences.getUnchecked("logging.logLevel")
      : undefined) ??
    import.meta.env.VITE_LOG_LEVEL ??
    "info";
  return (
    level === "error" ||
    requestedLevel === "debug" ||
    (requestedLevel === "info" && level === "info") ||
    (requestedLevel === "warn" && level !== "debug")
  );
}

function shouldGetStacktrace(level: LogLevel): boolean {
  return (
    level === "error" ||
    (usePreferences()["logging.stacktrace.collect.value"] ?? false) ||
    (usePreferences()["logging.stacktrace.all.value"] ?? false)
  );
}

export const logger = {
  logs: useSessionStorage("log", [] as LogEntry[], {
    mergeDefaults: (value) =>
      value.map((entry) => ({
        ...entry,
        timestamp: DateTime.fromISO(entry.timestamp as unknown as string),
      })),
  }),
  open: ref(false),
  async addLogEntry(log: Omit<LogEntry, "timestamp">) {
    if (shouldLog(log.level)) {
      const entry = Object.assign(log, { timestamp: DateTime.now() });
      entry.version = {
        ...(entry.version ?? {}),
        commit: __COMMIT_HASH__,
        version: __APP_VERSION__,
      };
      if (shouldGetStacktrace(entry.level)) {
        const trace = await getTrace(4);
        if (trace) {
          entry.source = trace.source;
          entry.stacktrace = trace.stacktrace;
        }
      }
      const maxLogSize =
        usePreferences()["logging.numberOfEntries.value"] ?? 200;
      if (this.logs.value.length > maxLogSize) {
        this.logs.value.splice(0, maxLogSize * 0.25);
      }
      this.logs.value.push(entry);
      console[entry.level](
        `[${entry.level.toUpperCase()}]: ${entry.timestamp.toISO()}`,
        entry.message,
        entry,
      );
      if (entry.error) {
        console[entry.level](entry.error);
      }
    }
  },
  info(tag: string, message: string, trace: Trace | undefined, other?: object) {
    this.addLogEntry({
      level: "info",
      tag,
      source: trace?.source,
      message,
      other,
    });
  },
  error(
    tag: string,
    message: string,
    trace: Trace | undefined,
    { error, ...other }: { error?: Error; [key: string]: unknown } = {},
  ) {
    this.addLogEntry({
      level: "error",
      tag,
      source: trace?.source,
      stacktrace: trace?.stacktrace,
      message,
      other,
      error: error ?? new Error(),
    });
  },
  warn(tag: string, message: string, trace: Trace | undefined, other?: object) {
    this.addLogEntry({
      level: "warn",
      tag,
      source: trace?.source,
      message,
      other,
    });
  },
  debug(
    tag: string,
    message: string,
    trace: Trace | undefined,
    { error, ...other }: { error?: Error; [key: string]: unknown } = {},
  ) {
    this.addLogEntry({
      level: "debug",
      tag,
      source: trace?.source,
      message,
      other,
      error: error,
    });
  },
  clear() {
    this.logs.value = [];
  },
};
