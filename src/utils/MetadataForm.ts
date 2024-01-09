export type CommonMetadataDiplay<T = unknown> = {
  label?: string;
  labels?: string;
  tooltip?: "question" | "description";
  items?: T[];
  rules?: ((data: T) => boolean)[];
  validateOn?:
    | "lazy"
    | "blur"
    | "input"
    | "submit"
    | "blur lazy"
    | "input lazy"
    | "submit lazy"
    | "lazy blur"
    | "lazy input"
    | "lazy submit";
};
