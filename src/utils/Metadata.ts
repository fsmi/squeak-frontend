import { graphql } from "@/model/generated";
import { DocumentType } from "@/model/generated/graphql";
import {
  parse,
  type InnerMetadata,
  type Metadata,
} from "@/utils/MetadataOperation";
import { useQueryV } from "./Apollo";
import { useQueryResult } from "./ResultWrapper";

export type GroupedMetadata = { [key in Metadata["type"]]?: Metadata[] };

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

async function fetchAndParseMetadata(documentType: DocumentType): Promise<{
  metadata: Metadata[];
}> {
  const query = useQueryV(metadataQuery, { documentType });
  return useQueryResult(
    query,
    (result) => {
      const metadata = result?.config.documents.metadataDefinition ?? [];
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
      return { metadata: data };
    },
    true,
  );
}

export async function getDocumentMetadata(documentType: DocumentType) {
  const { metadata } = await fetchAndParseMetadata(documentType);
  const groupedMetadata = metadata.reduce(
    (acc: GroupedMetadata, data: Metadata) => {
      if (acc[data.type] === undefined) {
        acc[data.type] = [];
      }
      acc[data.type]?.push(data);
      return acc;
    },
    {},
  );

  return {
    metadata,
    documentType,
    grouped: groupedMetadata,
  };
}
