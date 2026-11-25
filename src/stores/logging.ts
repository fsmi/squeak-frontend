import { TraceMap, originalPositionFor } from "@jridgewell/trace-mapping";
import { useSessionStorage } from "@vueuse/core";
import { DateTime } from "luxon";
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
  const frames = StackTrace.getSync();

  const mappedFrames = await Promise.all(
    frames.map(async (frame) => {
      if (
        !frame.fileName ||
        frame.lineNumber === undefined ||
        frame.columnNumber === undefined
      ) {
        return frame;
      }

      try {
        const response = await fetch(frame.fileName);
        if (!response.ok) return frame;

        const source = await response.text();
        const matches = [
          ...source.matchAll(/\/\/[#@]\s*sourceMappingURL=([^\s]+)/g),
        ];
        const mapReference = matches[matches.length - 1]?.[1];

        if (!mapReference) return frame;

        const mapUrl = new URL(mapReference, frame.fileName).href;
        const mapResponse = await fetch(mapUrl);
        if (!mapResponse.ok) return frame;

        const map = new TraceMap(await mapResponse.json(), mapUrl);
        const location = originalPositionFor(map, {
          line: frame.lineNumber,
          column: Math.max(0, frame.columnNumber - 1),
        });

        if (
          location.source === null ||
          location.line === null ||
          location.column === null
        ) {
          return frame;
        }

        return {
          ...frame,
          fileName: location.source,
          lineNumber: location.line,
          columnNumber: location.column + 1,
          functionName: location.name ?? frame.functionName,
        };
      } catch {
        return frame;
      }
    }),
  );

  const mappedFrame =
    mappedFrames[stackLevel] ?? mappedFrames[mappedFrames.length - 1];

  if (!mappedFrame?.fileName || mappedFrame.lineNumber === undefined) {
    return undefined;
  }

  return {
    source: {
      file: mappedFrame.fileName,
      line: mappedFrame.lineNumber,
      function: mappedFrame.functionName ?? "<anonymous>",
    },
    stacktrace: mappedFrames as unknown as StackTrace.StackFrame[],
  };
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
    onError: (error) => {
      console.log("exception occured during log saving", error);
    },
  }),
  open: ref(false),
  async addLogEntry(log: Omit<LogEntry, "timestamp">) {
    console.log("arst", log, shouldLog(log.level));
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
    console.log("inaorst");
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
