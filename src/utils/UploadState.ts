import { UploadState } from "@/model/generated/graphql";
import { mdiCheck, mdiClose, mdiUpdate } from "@mdi/js";

export const UploadStateToIcon: { [key in UploadState]: string } = {
  [UploadState.Approved]: mdiCheck,
  [UploadState.Pending]: mdiUpdate,
  [UploadState.Rejected]: mdiClose,
};

export const UploadStateToLocalizationId: { [key in UploadState]: string } = {
  [UploadState.Approved]: "uploads.stateLabels.Approved",
  [UploadState.Pending]: "uploads.stateLabels.Pending",
  [UploadState.Rejected]: "uploads.stateLabels.Rejected",
};
