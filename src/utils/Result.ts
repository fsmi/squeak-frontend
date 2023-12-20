export type Result<Success, Error> =
  | {
      state: "Success";
      result: Success;
    }
  | {
      state: "Error";
      result: Error;
    };
