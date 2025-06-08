import { RequestState } from "@/model/generated/graphql";

export const RequestStateToLocalizationId: { [Key in RequestState]: string } = {
  [RequestState.Done]: "requestState.done",
  [RequestState.New]: "requestState.new",
  [RequestState.Rejected]: "requestState.rejected",
  [RequestState.Requested]: "requestState.requested",
  [RequestState.Todo]: "requestState.todo",
};
