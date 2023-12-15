import { defineNuxtPlugin, useState } from "#app";

export interface DialogProps {
  title?: string;
  subtitle?: string;
  message: string;
  confirmLabel: string;
  abortLabel?: string;
  callbackFn: () => void;
  abortCallback?: () => void;
}

type DialogVars =
  | ({
      open: true;
    } & DialogProps)
  | ({ open: false } & Pick<DialogProps, "abortCallback">);

export default defineNuxtPlugin(() => {
  const useDialog = () =>
    useState<DialogVars>("DialogVars", () => {
      return {
        open: false,
      };
    });

  const show = (dialogData: DialogProps) => {
    useDialog().value = { ...dialogData, open: true };
  };

  return {
    provide: {
      dialog: { useDialog, show },
    },
  };
});
