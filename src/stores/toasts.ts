import { $t } from "@/i18n";
import { mdiAlert, mdiAlertCircle, mdiCheck, mdiInformation } from "@mdi/js";
import { defineStore } from "pinia";
import { ref, type Ref } from "vue";

type vuetifyColors = "error" | "info" | "success" | "warning";
export interface ToastProps {
  message: string;
  color: vuetifyColors;
  report?: boolean;
  icon: string;
  timer?: number;
}

interface ToastVars extends Omit<ToastProps, "timer"> {
  deleteAt: number;
  job: NodeJS.Timeout;
  cancel: (toast: ToastVars) => void;
  reset: (toast: ToastVars) => void;
}

export const useToasts = defineStore({
  id: "toast",
  state: () => ({ toasts: [] as ToastVars[] }),
  actions: {
    show(data: ToastProps) {
      const visibleTime = data.timer || 3000;
      const cancel = setTimeout(() => {
        this.toasts = this.toasts.filter(
          (toast) => toast.deleteAt >= Date.now(),
        );
      }, visibleTime + 100);

      this.toasts.push({
        message: data.message || $t("page.toast.defaultMessage"),
        color: data.color || "error",
        deleteAt: visibleTime + Date.now(),
        report: data.report,
        icon: data.icon || "mdi-check",
        job: cancel,
        cancel: (toast: ToastVars) => {
          clearTimeout(toast.job);
        },
        reset: (toast: ToastVars) => {
          toast.cancel(toast);
          toast.job = setTimeout(() => {
            this.toasts = this.toasts.filter(
              (toast) => toast.deleteAt >= Date.now(),
            );
          }, visibleTime + 100);
        },
      });
    },
    success(message: string) {
      this.show({
        message,
        color: "success",
        icon: mdiCheck,
      });
    },
    error(message: string) {
      this.show({
        message,
        color: "error",
        report: true,
        icon: mdiAlertCircle,
      });
    },
    userError(message: string) {
      this.show({
        message,
        color: "error",
        icon: mdiAlertCircle,
      });
    },
    warning(message: string) {
      this.show({
        message,
        color: "warning",
        icon: mdiAlert,
      });
    },
    info(message: string) {
      this.show({
        message,
        color: "info",
        icon: mdiInformation,
      });
    },
  },
});
