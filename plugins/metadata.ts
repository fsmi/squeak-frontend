import { graphql } from "~/model/generated";
import {
  DocumentFilter,
  DocumentType,
  MetadataInput,
} from "~/model/generated/graphql";

const metadataQuery = graphql(`
  query getMetadata($documentType: DocumentType!) {
    config {
      documents {
        metadataDefinition(documentType: $documentType) {
          key
          optional
          type
          supportsComparison
        }
      }
    }
  }
`);

type BasicMetadata = {
  key: string;
  supportsComparison: boolean;
};

export type MetadataString = {
  type: "String";
  value?: string;
};
export type MetadataBool = {
  type: "Boolean";
  value?: boolean;
};
export type MetadataNumber = {
  type: "Float" | "Int";
  value?: number;
};
export type MetadataDate = {
  type: "Date";
  value?: Date;
};

export type PrimitiveMetadata =
  | MetadataString
  | MetadataBool
  | MetadataDate
  | MetadataNumber;
export type MetadataTupel = {
  type: "Tupel";
  value: InnerMetadata[];
};
export type MetadataList = {
  type: "List";
  value: InnerMetadata[];
};
export type InnerMetadata = PrimitiveMetadata | MetadataTupel | MetadataList;
export type Metadata = InnerMetadata & BasicMetadata;

export interface FilterOperation {
  display: string;
  needs_data: boolean;
  toDocumentFilter: (metadata: Metadata) => Result<DocumentFilter, void>;
}

export const NoFilterOperation: FilterOperation = {
  display: "none",
  needs_data: false,
  toDocumentFilter: () => {
    return {
      state: "Error",
      result: undefined,
    };
  },
};

export const EqualFilterOperation: FilterOperation = {
  display: "eq",
  needs_data: true,
  toDocumentFilter: (metadata) => {
    if (!!metadata.value) {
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
  needs_data: false,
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
  needs_data: false,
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
  needs_data: true,
  toDocumentFilter: (metadata) => {
    if (!!metadata.value) {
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
  needs_data: true,
  toDocumentFilter: (metadata) => {
    if (!!metadata.value) {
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

export type Result<Success, Error> =
  | {
      state: "Success";
      result: Success;
    }
  | {
      state: "Error";
      result: Error;
    };

function parsePrimitiveMetadata(
  metadata: string
): Result<[string, PrimitiveMetadata], string> {
  if (metadata[0] === "S") {
    return {
      state: "Success",
      result: [metadata.substring(6), { type: "String" } as MetadataString],
    };
  } else if (metadata[0] === "B") {
    return {
      state: "Success",
      result: [metadata.substring(7), { type: "Boolean" } as MetadataBool],
    };
  } else if (metadata[0] === "F") {
    return {
      state: "Success",
      result: [metadata.substring(5), { type: "Float" } as MetadataNumber],
    };
  } else if (metadata[0] === "I") {
    return {
      state: "Success",
      result: [metadata.substring(3), { type: "Int" } as MetadataNumber],
    };
  } else if (metadata[0] === "D") {
    return {
      state: "Success",
      result: [metadata.substring(4), { type: "Date" } as MetadataDate],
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
): Result<[string, MetadataTupel], string> {
  let data = metadata.substring(1);
  const tupel = [];
  while (data[0] !== ")") {
    const result = parseMetadata(data);
    if (result.state === "Error") {
      return {
        result: metadata,
        state: result.state,
      };
    }
    const [_data, type] = result.result;
    if (_data[0] === ",") {
      data = _data.substring(1);
    } else {
      data = _data;
    }
    tupel.push(type);
  }
  data = data.substring(1);
  return {
    state: "Success",
    result: [
      data,
      {
        type: "Tupel",
        value: tupel,
      },
    ],
  };
}

function parseMetadataList(
  metadata: string
): Result<[string, MetadataList], string> {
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
    const [_data, type] = result.result;
    if (_data[0] === ",") {
      data = _data.substring(1);
    } else {
      data = _data;
    }
    list.push(type);
  }
  data = data.substring(1);
  return {
    state: "Success",
    result: [
      data,
      {
        type: "List",
        value: list,
      },
    ],
  };
}

function parseMetadata(
  metadata: string
): Result<[string, InnerMetadata], string> {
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

function parse(metadata: string): Result<InnerMetadata, string> {
  const result = parseMetadata(metadata.replaceAll(/\s/g, ""));
  if (result.state === "Error") {
    return result;
  }
  const [, type] = result.result;
  return {
    state: result.state,
    result: type,
  };
}

function metadataToInput(metadata: Metadata): MetadataInput {
  return {
    [metadata.type.toLowerCase()]: metadata.value,
  };
}

export type GroupedMetadata = { [key in Metadata["type"]]?: Metadata[] };

function fetchAndParseMetadata(documentType: DocumentType): {
  loading: Ref<boolean>;
  metadata: ComputedRef<Metadata[]>;
} {
  const { result, loading } = useQuery(metadataQuery, { documentType });
  const metadata = computed<Metadata[]>(() => {
    const metadata = result.value?.config.documents.metadataDefinition ?? [];
    const data: Metadata[] = metadata
      .map((data) => {
        return {
          key: data.key,
          optional: data.optional,
          supportsComparison: data.supportsComparison,
          parsed: parse(data.type),
        };
      })
      .map((data) => {
        if (data.parsed.state === "Error") {
          console.log("Couldn't parse metadata", data);
        }
        return data;
      })
      .filter((data) => data.parsed.state === "Success")
      .map(({ key, optional, parsed, supportsComparison }) => {
        return {
          key,
          optional,
          supportsComparison,
          ...(parsed.result as InnerMetadata),
        };
      });
    return data;
  });
  return {
    loading,
    metadata,
  };
}

export default defineNuxtPlugin(() => {
  return {
    provide: {
      useMetadata: {
        get: (documentType: DocumentType) => {
          const { loading, metadata } = fetchAndParseMetadata(documentType);
          const groupedMetadata = computed<GroupedMetadata>(() =>
            metadata.value.reduce((acc: GroupedMetadata, data: Metadata) => {
              if (acc[data.type] === undefined) {
                acc[data.type] = [];
              }
              acc[data.type]?.push(data);
              return acc;
            }, {})
          );

          return {
            metadata,
            grouped: groupedMetadata,
            loading,
          };
        },
      },
    },
  };
});
