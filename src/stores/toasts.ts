import { mdiAlert, mdiAlertCircle, mdiCheck, mdiInformation } from "@mdi/js";
import { defineStore } from "pinia";
import { useI18n } from "vue-i18n";

type vuetifyColors = 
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

export const useToasts = defineStore({
    id: 'toast',
    state: () => ({ toasts: [] as ToastVars[]}),
    actions: {
        show(data: ToastProps) {
            const { t } = useI18n();
            const visibleTime = data.timer || 3000;
            this.toasts.push({
                message: data.message || t("page.toast.defaultMessage"),
                color: data.color || "error",
                deleteAt: visibleTime + Date.now(),
                icon: data.icon || "mdi-check"
            });
            setTimeout(() => {
                this.toasts = this.toasts.filter((toasta) => toasta.deleteAt >= Date.now())
            }, visibleTime + 100)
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
    }
})