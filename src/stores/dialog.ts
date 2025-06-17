import { defineStore } from "pinia";

export interface DialogProps {
  title?: string;
  subtitle?: string;
  message: string;
  confirmLabel: string;
  abortLabel?: string;
  callbackFn: () => void;
  abortCallback?: () => void;
  handleDismissAsAbort?: boolean;
  width?: {
    min?: string;
    max?: string;
  };
}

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
    },
  },
});
