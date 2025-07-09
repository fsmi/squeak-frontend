import { RequestState } from "@/model/generated/graphql";

export const validOtherOptionRequestState = (
  current: RequestState,
  next: RequestState,
) => {
  switch (current) {
    case RequestState.New:
      return true;
    case RequestState.Requested:
      return [RequestState.Rejected, RequestState.Done].includes(next);
    case RequestState.Todo:
      return [RequestState.Requested, RequestState.Rejected].includes(next);
    case RequestState.Rejected:
      return [RequestState.Requested].includes(next);
    case RequestState.Done:
      return [RequestState.Requested].includes(next);
  }
};

export const isValidNextRequestState = (
  current: RequestState,
  next: RequestState,
) => {
  if (current === next) {
    return true;
  } else {
    switch (current) {
      case RequestState.New:
        return true;
      case RequestState.Requested:
        return [
          RequestState.Rejected,
          RequestState.Done,
          RequestState.Todo,
        ].includes(next);
      case RequestState.Todo:
        return [RequestState.Done, RequestState.Rejected].includes(next);
      case RequestState.Rejected:
        return [RequestState.Requested].includes(next);
      case RequestState.Done:
        return [RequestState.Todo].includes(next);
    }
  }
};
