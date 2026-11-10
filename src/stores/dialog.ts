import { defineStore } from "pinia";
import type { Component } from "vue";

export type DialogProps = {
  title?: string;
  subtitle?: string;
  confirmLabel: string;
  abortLabel?: string;
  callbackFn: () => void;
  abortCallback?: () => void;
  handleDismissAsAbort?: boolean;
  message?: string;
  forceUsage?: boolean;
  confirmEnabled?: () => boolean;
  content?: {
    component: Component;
    props?: Record<string | number | symbol, unknown>;
  };
  width?: {
    min?: string;
    max?: string;
  };
};

type DialogVars =
  | ({
      open: true;
    } & DialogProps)
  | ({ open: false } & Pick<
      DialogProps,
      "abortCallback" | "handleDismissAsAbort"
    >);

export const useDialog = defineStore({
  id: "dialog",
  state: () => ({
    dialog: { open: false } as DialogVars,
  }),
  actions: {
    show(data: DialogProps) {
      this.dialog = { ...data, open: true };
      return () => {
        this.dialog.open = false;
      };
    },
  },
});
