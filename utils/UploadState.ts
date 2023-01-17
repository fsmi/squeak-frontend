import { mdiCheck, mdiClose, mdiUpdate } from "@mdi/js";
import { UploadState } from "~/model/generated/graphql";

export const UploadStateToIcon: { [key in UploadState]: string } = {
  [UploadState.Pending]: mdiUpdate,
  [UploadState.Approved]: mdiCheck,
  [UploadState.Rejected]: mdiClose,
};
