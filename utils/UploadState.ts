import { UploadState } from "~/model/generated/graphql";
import { mdiUpdate, mdiCheck, mdiClose } from "@mdi/js";

export const UploadStateToIcon: { [key in UploadState]: string } = {
  [UploadState.Pending]: mdiUpdate,
  [UploadState.Approved]: mdiCheck,
  [UploadState.Rejected]: mdiClose,
};
