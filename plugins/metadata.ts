import { graphql } from "~/model/generated";
import { DocumentType } from "~/model/generated/graphql";
import {
  parse,
  type InnerMetadata,
  type Metadata,
} from "~/utils/MetadataOperation";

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
            }, {}),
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
