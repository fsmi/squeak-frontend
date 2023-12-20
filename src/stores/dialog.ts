import { defineStore } from "pinia";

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

export const useDialog = defineStore({
  id: 'dialog',
  state: () => ({
      dialog: { open: false } as DialogVars
  }),
  actions: {
      show(data: DialogProps) {
        console.log("asdad", data)
        this.dialog = {...data, open: true}
      }
  },
})