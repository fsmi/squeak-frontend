export type CommonMetadataDiplay<T = unknown> = {
  label?: string;
  labels?: string;
  tooltip?: "question" | "description";
  density?: "default" | "compact" | "comfortable";
  items?: T[];
  rules?: ((data: T) => boolean | string)[];
  disabled?: boolean;
  edit?: boolean;
  readonly?: boolean;
  displayOnly?: boolean;
  simple?: boolean;
  hideDetails?: boolean | "auto";
  clearable?: boolean;
  manualError?: boolean;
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
  sizes?: {
    xl?: number;
    md?: number;
    sm?: number;
    xs?: number;
    cols?: number;
  };
};
