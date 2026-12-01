import { RequestState } from "@/model/generated/graphql";

export const validOtherOptionNextRequestState = (
  current: RequestState,
  next: RequestState,
) => {
  switch (current) {
    // Next states: Requested (primary)
    case RequestState.New:
      return false;
    // Next states: Todo (primary), Rejected
    case RequestState.Requested:
      return [RequestState.Rejected].includes(next);
    // Next states: Done (primary), Rejected
    case RequestState.Todo:
      return [RequestState.Rejected].includes(next);
    // Next states: -
    case RequestState.Rejected:
      return false;
    // Next states: -
    case RequestState.Done:
      return false;
  }
};

export const validPreviousRequestState = (
  current: RequestState,
  next: RequestState,
) => {
  switch (current) {
    // Prev states: -
    case RequestState.New:
      return false;
    // Prev states: New
    case RequestState.Requested:
      return [RequestState.New].includes(next);
    // Prev states: Requested
    case RequestState.Todo:
      return [RequestState.Requested].includes(next);
    // Prev states: Requested, Todo
    case RequestState.Rejected:
      return [RequestState.Requested, RequestState.Todo].includes(next);
    // Prev states: Todo
    case RequestState.Done:
      return [RequestState.Todo].includes(next);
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
