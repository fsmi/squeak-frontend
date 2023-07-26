import { graphql } from "~/model/generated";
import { DocumentType } from "~/model/generated/graphql";

export type MetadataString = {
  type: "String";
  key?: string;
  optional?: boolean;
  value?: string;
};
export type MetadataBool = {
  type: "Boolean";
  key?: string;
  optional?: boolean;
  value?: boolean;
};
export type MetadataNumber = {
  type: "Float" | "Int";
  key?: string;
  optional?: boolean;
  value?: number;
};
export type MetadataDate = {
  type: "Date";
  key?: string;
  optional?: boolean;
  value?: Date;
};

export type PrimitiveMetadata =
  | MetadataString
  | MetadataBool
  | MetadataDate
  | MetadataNumber;
export type MetadataTupel = {
  type: "Tupel";
  key?: string;
  optional?: boolean;
  value: Metadata[];
};
export type MetadataList = {
  type: "List";
  key?: string;
  optional?: boolean;
  value: Metadata[];
};
export type Metadata = PrimitiveMetadata | MetadataTupel | MetadataList;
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
  let tupel = [];
  while (data[0] !== ")") {
    let result = parseMetadata(data);
    if (result.state === "Error") {
      console.log(metadata);
      return {
        result: metadata,
        state: result.state,
      };
    }
    let [_data, type] = result.result;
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
  let list = [];
  while (data[0] !== "]") {
    let result = parseMetadata(data);
    if (result.state === "Error") {
      console.log(metadata);
      return {
        result: metadata,
        state: result.state,
      };
    }
    let [_data, type] = result.result;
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

function parseMetadata(metadata: string): Result<[string, Metadata], string> {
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

function parse(metadata: string): Result<Metadata, string> {
  let result = parseMetadata(metadata.replaceAll(/\s/g, ""));
  if (result.state === "Error") {
    return result;
  }
  let [, type] = result.result;
  return {
    state: result.state,
    result: type,
  };
}

export type GroupedMetadata = { [key in Metadata["type"]]?: Metadata[] };

const metadataQuery = graphql(`
  query getMetadata($documentType: DocumentType!) {
    config {
      documents {
        metadataDefinition(documentType: $documentType) {
          key
          optional
          type
        }
      }
    }
  }
`);

function fetchAndParseMetadata(documentType: DocumentType): {
  loading: Ref<boolean>;
  metadata: ComputedRef<Metadata[]>;
} {
  const { result, loading } = useQuery(metadataQuery, { documentType });
  const metadata = computed<Metadata[]>(() => {
    const metadata = result.value?.config.documents.metadataDefinition ?? [];
    metadata.push({
      __typename: "MetaDefinition",
      key: "course_list",
      optional: true,
      type: "[(String,String,Int,String)]",
    });
    metadata.push({
      __typename: "MetaDefinition",
      key: "Test",
      optional: true,
      type: "[([Int,String],String,[Int,Int])]",
    });
    const data: Metadata[] = metadata
      .map((data) => {
        return {
          key: data.key,
          optional: data.optional,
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
      .map(({ key, optional, parsed }) => {
        return {
          key,
          optional,
          ...(parsed.result as Metadata),
        };
      });
    return data;
  });
  return {
    loading,
    metadata,
  };
}

class MetadataVisitor {
  visit(data: Metadata) {
    switch (data.type) {
      case "List":
        this.visitMetadataList(data);
        break;
      case "Tupel":
        this.visitMetadataTuple(data);
        break;
      default:
        this.visitMetadataPrimitive(data);
        break;
    }
  }

  visitMetadataList(list: MetadataList) {
    list.value.forEach((data) => this.visit(data));
  }
  visitMetadataTuple(list: MetadataTupel) {
    list.value.forEach((data) => this.visit(data));
  }
  visitMetadataPrimitive(list: Metadata) {}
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
      count: (metadata: Metadata) => {},
    },
  };
});
