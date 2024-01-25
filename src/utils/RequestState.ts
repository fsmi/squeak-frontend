import { RequestState } from "@/model/generated/graphql";

export const RequestStateToLocalizationId: { [Key in RequestState]: string } = {
  [RequestState.Done]: "state.done",
  [RequestState.New]: "state.new",
  [RequestState.Rejected]: "state.rejected",
  [RequestState.Requested]: "state.requested",
  [RequestState.Todo]: "state.todo",
};
