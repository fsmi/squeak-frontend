import type { DocumentFilter, MetadataInput } from "@/model/generated/graphql";
import type { Result } from "./Result";

/**
 * @param T This type parameter encodes a different type used as value in a metadata,
 *          even if no value is associated with the metadata.
 */
// eslint-disable-next-line
export interface BaseMetadata<T, S extends string> {
  type: S;
}
export type MetadataInfo = {
  key: string;
  supportsComparison: boolean;
  optional: boolean;
};

export type MetadataString = BaseMetadata<string, "String">;
export type MetadataBool = BaseMetadata<boolean, "Boolean">;
export type MetadataNumber = BaseMetadata<number, "Float" | "Int">;
export type MetadataDate = BaseMetadata<Date, "Date">;
export type MetadataPrimitive =
  | MetadataString
  | MetadataBool
  | MetadataNumber
  | MetadataDate;

export type MetadataList<
  B extends boolean = false,
  O extends boolean = false,
> = WithValue<
  BaseMetadata<
    (B extends true ? WithValue<InnerMetadata<B, O>> : InnerMetadata<B, O>)[],
    "List"
  >
>;
export type MetadataTuple<B extends boolean = false> = WithValue<
  BaseMetadata<
    (B extends true ? WithValue<InnerMetadata<B>> : InnerMetadata<B>)[],
    "Tuple"
  >
>;
export type InnerMetadata<
  B extends boolean = false,
  O extends boolean = false,
> =
  | (B extends true ? WithValue<MetadataPrimitive, O> : MetadataPrimitive)
  | MetadataList<B, O>
  | MetadataTuple<B>;
export type Metadata<
  B extends boolean = false,
  O extends boolean = false,
> = InnerMetadata<B, O> & MetadataInfo;

export type WithValue<
  M extends BaseMetadata<unknown, string>,
  O extends boolean = false,
> = M extends BaseMetadata<infer T, string>
  ? M & (O extends true ? { value?: T } : { value: T })
  : never;
export type FilterValue<
  M extends BaseMetadata<unknown, string>,
  O extends boolean = false,
> = {
  operation: FilterOperation;
} & (O extends true ? { metadata?: WithValue<M> } : { metadata: WithValue<M> });
export function isValidFilterValue<M extends BaseMetadata<unknown, string>>(
  f: FilterValue<M, boolean>,
): f is FilterValue<M> {
  return !!f.metadata;
}
export type MetadataPrimitiveInfo = MetadataPrimitive & MetadataInfo;

export type FilterDisplay = "none" | "eq" | "lt" | "gt" | "has" | "misses";
export interface FilterOperation {
  display: FilterDisplay;
  needsData: boolean;
  toDocumentFilter: (
    metadata: WithValue<Metadata<true>>,
  ) => Result<DocumentFilter, void>;
}

export function isValidMetadata(
  m: WithValue<Metadata> | InnerMetadata<true, boolean>,
): m is NonNullable<WithValue<Metadata> | WithValue<InnerMetadata<true>>> {
  if (m.type === "Tuple" || m.type === "List") {
    return (
      !!m.value &&
      m.value.every((v) =>
        !!v ? isValidMetadata(v as WithValue<InnerMetadata<true>>) : false,
      )
    );
  }
  return !!m.value;
}

export function removeValue(
  m: WithValue<InnerMetadata<true, boolean>>,
): InnerMetadata<true, true> {
  if (m.type === "Tuple" || m.type === "List") {
    m.value.map(removeValue);
  }
  return m;
}

export function withDefaultValue(
  m: InnerMetadata<boolean, boolean>,
): InnerMetadata<boolean, false> {
  if (m.type === "Boolean") {
    return {
      ...m,

      value: false,
    };
  } else if (m.type === "Float" || m.type === "Int") {
    return {
      ...m,
      value: 0,
    };
  } else if (m.type === "String") {
    return {
      ...m,
      value: "",
    };
  } else if (m.type === "Date") {
    return {
      ...m,
      value: new Date(),
    };
  } else if (m.type === "List" || m.type === "Tuple") {
    return {
      ...m,
      value: m.value ? m.value.map((n) => withDefaultValue(n)) : [],
    };
  }
  // never happens
  throw Error();
}

export function withSuppliedValue(
  m: InnerMetadata<true, boolean>,
  value: (typeof m)["value"],
): InnerMetadata<true, false> {
  if (m.type === "Boolean") {
    return {
      ...m,

      value: value as boolean,
    };
  } else if (m.type === "Float" || m.type === "Int") {
    return {
      ...m,
      value: value as number,
    };
  } else if (m.type === "String") {
    return {
      ...m,
      value: value as string,
    };
  } else if (m.type === "Date") {
    return {
      ...m,
      value: value as Date,
    };
  } else if (m.type === "List" || m.type === "Tuple") {
    return {
      ...m,
      value: value as [],
    };
  }
  // never happens
  throw Error();
}

export function metadataToInput(
  metadata: WithValue<Metadata<true>> | InnerMetadata<true, false>,
): MetadataInput {
  if (metadata.type === "Tuple" || metadata.type === "List") {
    return {
      list: metadata.value.map((data) => metadataToInput(data)),
    };
  }
  return {
    [metadata.type.toLowerCase()]: metadata.value,
  };
}

export const NoFilterOperation: FilterOperation = {
  display: "none",
  needsData: false,
  toDocumentFilter: () => {
    return {
      state: "Error",
      result: undefined,
    };
  },
};

export const EqualFilterOperation: FilterOperation = {
  display: "eq",
  needsData: true,
  toDocumentFilter: (metadata) => {
    if (isValidMetadata(metadata)) {
      return {
        state: "Success",
        result: {
          metadataEqual: {
            key: metadata.key,
            value: metadataToInput(metadata),
          },
        },
      };
    } else {
      return {
        state: "Error",
        result: undefined,
      };
    }
  },
};

export const HasFilterOperation: FilterOperation = {
  display: "has",
  needsData: false,
  toDocumentFilter: (metadata) => {
    return {
      state: "Success",
      result: {
        metadataHasKey: metadata.key,
      },
    };
  },
};

export const MissesFilterOperation: FilterOperation = {
  display: "misses",
  needsData: false,
  toDocumentFilter: (metadata) => {
    return {
      state: "Success",
      result: {
        metadataMissesKey: metadata.key,
      },
    };
  },
};

export const GreaterEqualFilterOperation: FilterOperation = {
  display: "gt",
  needsData: true,
  toDocumentFilter: (metadata) => {
    if (isValidMetadata(metadata)) {
      return {
        state: "Success",
        result: {
          metadataGreaterEqual: {
            key: metadata.key,
            value: metadataToInput(metadata),
          },
        },
      };
    } else {
      return {
        state: "Error",
        result: undefined,
      };
    }
  },
};

export const LessEqualFilterOperation: FilterOperation = {
  display: "lt",
  needsData: true,
  toDocumentFilter: (metadata) => {
    if (isValidMetadata(metadata)) {
      return {
        state: "Success",
        result: {
          metadataLessEqual: {
            key: metadata.key,
            value: metadataToInput(metadata),
          },
        },
      };
    } else {
      return {
        state: "Error",
        result: undefined,
      };
    }
  },
};

export function getMetadataOperations<M extends MetadataInfo>(metadata: M) {
  return metadata.supportsComparison
    ? ExtendedFilterOperation
    : NormalFilterOperation;
}

export const NormalFilterOperation = [
  EqualFilterOperation,
  HasFilterOperation,
  MissesFilterOperation,
];
export const ExtendedFilterOperation = [
  GreaterEqualFilterOperation,
  LessEqualFilterOperation,
  ...NormalFilterOperation,
];

type Parsed<M> = {
  parse: string;
  type: M;
};

function parsePrimitiveMetadata(
  metadata: string,
): Result<Parsed<MetadataPrimitive>, string> {
  if (metadata[0] === "S") {
    return {
      state: "Success",
      result: {
        parse: metadata.substring(6),
        type: { type: "String" },
      },
    };
  } else if (metadata[0] === "B") {
    return {
      state: "Success",
      result: {
        parse: metadata.substring(7),
        type: { type: "Boolean" },
      },
    };
  } else if (metadata[0] === "F") {
    return {
      state: "Success",
      result: {
        parse: metadata.substring(5),
        type: { type: "Float" },
      },
    };
  } else if (metadata[0] === "I") {
    return {
      state: "Success",
      result: {
        parse: metadata.substring(3),
        type: { type: "Int" },
      },
    };
  } else if (metadata[0] === "D") {
    return {
      state: "Success",
      result: {
        parse: metadata.substring(4),
        type: { type: "Date" },
      },
    };
  } else {
    return {
      state: "Error",
      result: metadata,
    };
  }
}

function parseMetadataTuple(
  metadata: string,
): Result<Parsed<MetadataTuple>, string> {
  let data = metadata.substring(1);
  const tuple: InnerMetadata[] = [];
  while (data[0] !== ")") {
    const result = parseMetadata(data);
    if (result.state === "Error") {
      return {
        result: metadata,
        state: result.state,
      };
    }
    const { parse, type } = result.result;
    if (parse[0] === ",") {
      data = parse.substring(1);
    } else {
      data = parse;
    }
    tuple.push(type);
  }
  data = data.substring(1);
  return {
    state: "Success",
    result: {
      parse: data,
      type: {
        type: "Tuple",
        value: tuple,
      },
    },
  };
}

function parseMetadataList(
  metadata: string,
): Result<Parsed<MetadataList>, string> {
  let data = metadata.substring(1);
  const list = [];
  while (data[0] !== "]") {
    const result = parseMetadata(data);
    if (result.state === "Error") {
      return {
        result: metadata,
        state: result.state,
      };
    }
    const { parse, type } = result.result;
    if (parse[0] === ",") {
      data = parse.substring(1);
    } else {
      data = parse;
    }
    list.push(type);
  }
  data = data.substring(1);
  return {
    state: "Success",
    result: {
      parse: data,
      type: {
        type: "List",
        value: list,
      },
    },
  };
}

function parseMetadata(
  metadata: string,
): Result<Parsed<InnerMetadata>, string> {
  let parse;
  if (metadata[0] === "(") {
    parse = parseMetadataTuple;
  } else if (metadata[0] === "[") {
    parse = parseMetadataList;
  } else {
    parse = parsePrimitiveMetadata;
  }
  return parse(metadata);
}

export function parse(metadata: string): Result<InnerMetadata, string> {
  const result = parseMetadata(metadata.replaceAll(/\s/g, ""));
  if (result.state === "Error") {
    return result;
  }
  const { type } = result.result;
  return {
    state: result.state,
    result: type,
  };
}
