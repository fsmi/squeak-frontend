import { DocumentFilter, MetadataInput } from "~/model/generated/graphql";
import { Optional } from "./Optional";

type BaseMetadata = {
  type: string;
  _marker?: any
}

interface TypedMetadata<T, S extends string> extends BaseMetadata {
  type: S;
  _marker?: T | never
}

export type MetadataString = TypedMetadata<string, 'String'>;
export type MetadataBool = TypedMetadata<boolean, 'Boolean'>;
export type MetadataNumber = TypedMetadata<number, 'Float' | 'Int'>;
export type MetadataDate = TypedMetadata<Date, 'Date'>;
export type MetadataPrimitive = MetadataString | MetadataBool | MetadataNumber | MetadataDate;
export type WithValueMetadataPrimitive<O extends boolean = false> = WithValue<MetadataString, O> | WithValue<MetadataBool, O> | WithValue<MetadataNumber, O> | WithValue<MetadataDate, O>;

export type MetadataList<B extends boolean = false, O extends boolean = false> = WithValue<TypedMetadata<(B extends true ? ValueInnerMetadata<O> : InnerMetadata)[], 'List'>>;
export type MetadataTuple<B extends boolean = false> = WithValue<TypedMetadata<(B extends true ? ValueInnerMetadata<true> : InnerMetadata)[], 'Tuple'>>;
let a: MetadataTuple<true> = {
  type: 'Tuple',
  value: [{
    type: 'List',
    value: [{
        type: 'Boolean',
    }
    ]
  }]
}
export type InnerMetadata = MetadataPrimitive | MetadataList | MetadataTuple;
export type ValueInnerMetadata<O extends boolean = false> = WithValueMetadataPrimitive<O> | MetadataList<true, O> | MetadataTuple<true>;
type MetadataInfo = {
  key: string;
  supportsComparison: boolean;
}
export type Metadata = InnerMetadata & MetadataInfo;
export type WithValueMetadata = ValueInnerMetadata & MetadataInfo;

export type WithValue<M extends BaseMetadata, O extends boolean = false> = M & (O extends true ? { value?: M['_marker'] } : { value: NonNullable<M['_marker']>});
export type FilterValue<O extends boolean = false> = {
  operation: FilterOperation,
} & (O extends true ? { metadata?: WithValueMetadata } : {metadata: WithValueMetadata });
export function isValidFilterValue(f: FilterValue<boolean>): f is FilterValue {
  return !!f.metadata
}

export type Result<Success, Error> =
  | {
      state: "Success";
      result: Success;
    }
  | {
      state: "Error";
      result: Error;
    };

export type FilterDisplay = "none" | "eq" | "lt" | "gt" | "has" | "misses";
export interface FilterOperation {
  display: FilterDisplay;
  needsData: boolean;
  toDocumentFilter: (metadata: WithValueMetadata) => Result<DocumentFilter, void>;
}

export function isValidMetadata(m: WithValueMetadata | ValueInnerMetadata<boolean>): m is NonNullable<WithValueMetadata | ValueInnerMetadata> {
  if (m.type === "Tuple" || m.type === "List") { 
    return !!m.value && m.value.map(v => !!v ? isValidMetadata(v as ValueInnerMetadata) : false).reduce((acc, b) => acc && b, true)
  } else {
    return !!m.value
  }
}

export function removeValue(m: ValueInnerMetadata<boolean>): ValueInnerMetadata<true> {
  if (m.type === 'Tuple' || m.type === 'List') {
    m.value.map(removeValue);
  } else {
    m.value = undefined;
  }
  return m;
}

function metadataToInput(metadata: WithValue<Metadata>): MetadataInput {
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

type Parsed<M extends BaseMetadata> = {
  parse: string,
  type: M
};

function parsePrimitiveMetadata(
  metadata: string
): Result<Parsed<MetadataPrimitive>, string> {
  if (metadata[0] === "S") {
    return {
      state: "Success",
      result: {
        parse: metadata.substring(6), 
        type: { type: "String" }
      },
    };
  } else if (metadata[0] === "B") {
    return {
      state: "Success",
      result: {
        parse: metadata.substring(7),
        type: { type: "Boolean" }
      },
    };
  } else if (metadata[0] === "F") {
    return {
      state: "Success",
      result: {
        parse: metadata.substring(5),
        type: { type: "Float" }
      },
    };
  } else if (metadata[0] === "I") {
    return {
      state: "Success",
      result: {
        parse: metadata.substring(3),
        type: { type: "Int" }
      },
    };
  } else if (metadata[0] === "D") {
    return {
      state: "Success",
      result: {
        parse: metadata.substring(4),
        type: { type: "Date" }
      },
    };
  } else {
    return {
      state: "Error",
      result: metadata,
    };
  }
}

function parseMetadataTupel(
  metadata: string
): Result<Parsed<MetadataTuple>, string> {
  let data = metadata.substring(1);
  const tupel: InnerMetadata[] = [];
  while (data[0] !== ")") {
    const result = parseMetadata(data);
    if (result.state === "Error") {
      return {
        result: metadata,
        state: result.state,
      };
    }
    const { parse, type} = result.result;
    if (parse[0] === ",") {
      data = parse.substring(1);
    } else {
      data = parse;
    }
    tupel.push(type);
  }
  data = data.substring(1);
  return {
    state: "Success",
    result: {
      parse: data,
      type: {
        type: "Tuple",
        value: tupel,
      },
    },
  };
}

function parseMetadataList(
  metadata: string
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
    const { parse, type} = result.result;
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
  metadata: string
): Result<Parsed<InnerMetadata>, string> {
  let parse;
  if (metadata[0] === "(") {
    parse = parseMetadataTupel;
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
  const {type} = result.result;
  return {
    state: result.state,
    result: type,
  };
}