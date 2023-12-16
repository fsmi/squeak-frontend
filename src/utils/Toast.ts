import { mdiAlert, mdiAlertCircle, mdiCheck, mdiInformation } from "@mdi/js";
import { useI18n } from "vue-i18n";
import type { VuetifyOptions } from "vuetify/lib/framework.mjs";

type ValueOf<T> = T[keyof T];
type vuetifyColors = 
  | "background"
  | "surface"
  | "primary"
  | "secondary"
  | "tertiary"
  | "quaternary"
  | "error"
  | "info"
  | "success"
  | "warning"
export interface ToastProps {
  message: string;
  color: vuetifyColors;
  icon: string;
  timer?: number;
}

interface ToastVars extends Omit<ToastProps, "timer"> {
  deleteAt: number;
}

export default defineNuxtPlugin(() => {
  const { t: $t} = useI18n();
  const useToasts = () => useState<ToastVars[]>("toastVars", () => []);

  const show = (data: ToastProps) => {
    const visibleTime = data.timer || 3000;
    useToasts().value.push({
      message:
        data.message || $t("page.toast.defaultMessage"),
      color: data.color || "error",
      deleteAt: visibleTime + Date.now(),
      icon: data.icon || "mdi-check",
    });
    setTimeout(() => {
      useToasts().value = useToasts().value.filter(
        (ele) => ele.deleteAt >= Date.now(),
      );
    }, visibleTime + 100);
  };

  const success = (message: string) => {
    show({
      message,
      color: "success",
      icon: mdiCheck,
    });
  };
  const error = (message: string) => {
    show({
      message,
      color: "error",
      icon: mdiAlertCircle,
    });
  };
  const warning = (message: string) => {
    show({
      message,
      color: "warning",
      icon: mdiAlert,
    });
  };
  const info = (message: string) => {
    show({
      message,
      color: "info",
      icon: mdiInformation,
    });
  };
  return {
    provide: {
      toast: { toasts: useToasts, show, success, error, warning, info },
    },
  };
});
