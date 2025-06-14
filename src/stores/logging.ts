import { useSessionStorage } from "@vueuse/core";
import { DateTime } from "luxon";
import { defineStore } from "pinia";
import StackTrace from "stacktrace-js";
import StackTraceGPS from "stacktrace-gps";

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export type SourceSpan = {
  file: string;
  line: number;
  function: string;
}

type LogEntry = {
  level: LogLevel;
  tag: string;
  message: string;
  timestamp: DateTime;
  other?: object;
  source?: SourceSpan;
  trace?: Error;
}

export async function getSourceSpan(stackLevel = 2): Promise<SourceSpan | undefined> {
  const frame = await StackTrace.get().then((frames) => {
    const frame = frames[stackLevel] || frames[frames.length - 1];
    if (frame.functionName === undefined || frame.fileName === undefined || frame.lineNumber === undefined) {
      return undefined;
    }
    return frame;
  });

  if (frame === undefined) {
    return undefined;
  }

  return (new StackTraceGPS()).pinpoint(frame as unknown as StackFrame).then((frame) => {
    if (frame.functionName === undefined || frame.fileName === undefined || frame.lineNumber === undefined) {
      return undefined;
    }
    return {
      file: frame.fileName,
      line: frame.lineNumber,
      function: frame.functionName
    }
  })
}

function shouldLog(level: LogLevel): boolean {
  const requestedLevel: LogLevel = import.meta.env.VITE_LOG_LEVEL;
  return level === 'error' || requestedLevel === 'debug' || (requestedLevel === 'info' && level === 'info') || (requestedLevel === 'warn' && level !== "debug") 
}

export const useLog = defineStore({
  id: 'log',
  state: () => useSessionStorage('log', {log: [] as LogEntry[]}),
  actions: {
    addLogEntry(log: Omit<LogEntry, 'timestamp'>) {
      if (shouldLog(log.level)) {
        const entry = Object.assign(log, { timestamp: DateTime.now() });
        if (this.log.length > 500) {
          this.log.splice(0, 100);
        }
        this.log.push(entry);
        console[entry.level](`[${entry.level.toUpperCase()}]: ${entry.timestamp.toISO()}`, entry.message, entry);
        if (entry.trace) {
          console[entry.level](entry.trace);
        }
      }
    },
    info(tag: string, message: string, source: SourceSpan | undefined, other?: object) {
      this.addLogEntry({ level: 'info', tag, source, message, other })
    },
    error(tag: string, message: string, source: SourceSpan | undefined, {error, ...other}: { error?: Error, [key: string]: unknown} = {}) {
      this.addLogEntry({ level: 'error', tag, source, message, other, trace: error ?? new Error() })
    },
    warn(tag: string, message: string, source: SourceSpan | undefined, other?: object) {
      this.addLogEntry({ level: 'warn', tag, source, message, other })
    },
    debug(tag: string, message: string, source: SourceSpan | undefined, { error, ...other }: { error?: Error, [key: string]: unknown} = {}) {
      this.addLogEntry({ level: 'debug', tag, source, message, other, trace: error })
    }
  }
})