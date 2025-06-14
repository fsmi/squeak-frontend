import { useSessionStorage } from "@vueuse/core";
import { DateTime } from "luxon";
import { defineStore } from "pinia";

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export type SourceSpan = {
  file: string;
  line: string;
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

export function getSourceSpan(stackLevel = 3): SourceSpan | undefined {
  const stack = new Error().stack;
  
  if (stack === undefined) {
    return undefined;
  }

  const lines = stack.split('\n');
  const line = lines[stackLevel] || lines[lines.length - 1];

  // This regex was obtained through AI, so should be examined carefully.
  // The purpose is to parse the stacktraces produced by chromium and firefox to retreive caller information.
  const match = line.match(/\((.*):(\d+):(\d+)\)/) || line.match(/at (.*):(\d+):(\d+)/); // Firefox

  if (match === undefined || match === null) {
    return undefined;
  }
  return {
    file: match[1],
    line: match[2]
  }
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
        this.log.push(entry);
        console.log(new Error().stack?.split("\n"))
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