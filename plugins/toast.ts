import {defineNuxtPlugin, useState} from "#app";
import {mdiAlert, mdiAlertCircle, mdiCheck, mdiInformation} from "@mdi/js";

export interface ToastProps {
  message: string;
  color: string;
  icon: string;
  timer?: number;
}

interface ToastVars extends Omit<ToastProps, "timer"> {
  deleteAt: number;
}


export interface Visualizer {
  show(data: ToastProps): void
}

export default defineNuxtPlugin((nuxtApp) => {

  const useToasts = () => useState<ToastVars[]>("toastVars", () => []);

  const show = (data: ToastProps) => {
    useToasts().value.push({
      message: data.message || 'missing "message".',
      color: data.color || 'error',
      deleteAt: (data.timer || 3000) + Date.now(),
      icon: data.icon || 'mdi-check',
    })
    setTimeout(() => {
      useToasts().value = useToasts().value.filter(ele => ele.deleteAt >= Date.now())
    }, (data.timer || 3000) + 100);
  }

  const success = (message: string) => {
    show({
        message: message,
        color: "success",
        icon: mdiCheck
      }
    )
  }
  const error = (message: string) => {
    show({
        message: message,
        color: "error",
        icon: mdiAlertCircle
      }
    )
  }
  const warning = (message: string) => {
    show({
        message: message,
        color: "warning",
        icon: mdiAlert
      }
    )
  }
  const info = (message: string) => {
    show({
        message: message,
        color: "info",
        icon: mdiInformation
      }
    )
  }
  return {
    provide: {
      toast: {toasts: useToasts, show, success, error, warning, info},
    },
  };
});