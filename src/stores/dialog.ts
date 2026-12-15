import { defineStore } from "pinia";
import type { Component } from "vue";

export type DialogProps = {
  title?: string;
  subtitle?: string;
  confirmLabel: string;
  abortLabel?: string;
  secondaryLabel?: () => string | undefined;
  callbackFn: () => void;
  abortCallback?: () => void;
  secondaryAction?: () => void;
  handleDismissAsAbort?: boolean;
  message?: string;
  forceUsage?: boolean;
  confirmEnabled?: () => boolean;
  secondaryEnabled?: () => boolean;
  closeManually?: boolean;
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

export const useDialog = defineStore("dialog", {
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
