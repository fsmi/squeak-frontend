import { DocumentType } from "@/model/generated/graphql";
import type { PerDocument } from "./DocumentType";
import {
  getMetadataOperations,
  withSuppliedValue,
  type FilterOperation,
  type FilterValue,
  type Metadata,
  type MetadataInfo,
  type MetadataPrimitive,
  type MetadataPrimitiveInfo,
  type WithValue,
} from "./MetadataOperation";
import {
  QFStageResult,
  filterQF,
  startStage,
  toQFResult,
  type QuickFilterStage,
} from "./QuickFilter";

export type QuickFilterSuggestion = {
  data?: FilterValue<Metadata>;
  display: {
    value: string;
    desc: {
      type: "literal" | "translate";
      label: string;
    };
  };
};
export type QuickFilterMetadata = Pick<
  Metadata,
  "key" | "supportsComparison" | "type"
>;

const DocumentQuickFilterMapping: PerDocument<string> = {
  [DocumentType.WrittenExam]: "w",
  [DocumentType.WrittenMock]: "m",
  [DocumentType.OralExam]: "o",
  [DocumentType.OralReexam]: "r",
  [DocumentType.WrittenTranscript]: "t",
};

const documentQuickFilterStage: QuickFilterStage<object, void, DocumentType> = (
  filter,
  world,
) => {
  return startStage<object, void, DocumentType>(filter, world).generate(
    (filterValue) => {
      return () =>
        Object.entries(DocumentQuickFilterMapping)
          .filter(([, k]) => filterQF(k, filterValue))
          .map(([d, k]) =>
            toQFResult(
              k,
              { type: "literal", label: d },
              () => (k === filterValue ? "complete" : "incomplete"),
              () => d as DocumentType,
            ),
          );
    },
  );
};

const metadataQuickFilterStage: QuickFilterStage<
  { metadata: Partial<PerDocument<QuickFilterMetadata[]>> },
  DocumentType,
  MetadataPrimitiveInfo
> = (filter, world) => {
  return startStage<
    { metadata: Partial<PerDocument<QuickFilterMetadata[]>> },
    DocumentType,
    MetadataPrimitiveInfo
  >(filter, world).generate((filterValue) => {
    return (document) =>
      (world.data.metadata[document] ?? [])
        .filter((mdata) => mdata.type !== "Tuple" && mdata.type !== "List")
        .map((mdata) => mdata as MetadataPrimitive & MetadataInfo)
        .filter((mdata) => filterQF(mdata.key, filterValue))
        .map((mdata) =>
          toQFResult(
            mdata.key,
            { type: "translate", label: `metadata.${mdata.key}.label` },
            () => (mdata.key === filterValue ? "complete" : "incomplete"),
            () => mdata,
          ),
        );
  });
};

const metadataOperationQuickFilterStage: QuickFilterStage<
  object,
  MetadataPrimitiveInfo,
  { metadata: MetadataPrimitiveInfo; operation: FilterOperation }
> = (filter, world) => {
  return startStage<
    object,
    MetadataPrimitiveInfo,
    { metadata: MetadataPrimitiveInfo; operation: FilterOperation }
  >(filter, world).generate((filterValue) => {
    return (metadata) =>
      getMetadataOperations(metadata)
        .filter((op) => filterQF(op.display, filterValue))
        .map((op) =>
          toQFResult(
            op.display,
            { type: "literal", label: op.display },
            () => {
              if (!op.needsData) {
                return "fulfilled";
              } else {
                return filterValue === op.display ? "complete" : "incomplete";
              }
            },
            () => {
              return { metadata, operation: op };
            },
          ),
        );
  });
};

const supplyFilterValueQuickFilterStage: QuickFilterStage<
  object,
  {
    metadata: Omit<MetadataPrimitiveInfo, "optional">;
    operation: FilterOperation;
  },
  FilterValue<Omit<MetadataPrimitiveInfo, "optional">>
> = (filter, world) => {
  return startStage<
    object,
    {
      metadata: Omit<MetadataPrimitiveInfo, "optional">;
      operation: FilterOperation;
    },
    FilterValue<Omit<MetadataPrimitiveInfo, "optional">>
  >(filter, world).generate((filterValue) => {
    return ({ metadata, operation }) => {
      return [
        toQFResult(
          operation.needsData ? filterValue : "",
          {
            type: "literal",
            label: operation.needsData ? filterValue : operation.display,
          },
          () => "fulfilled",
          () => {
            return {
              operation,
              metadata: (operation.needsData
                ? withSuppliedValue(metadata as MetadataPrimitive, filterValue)
                : metadata) as WithValue<
                Omit<MetadataPrimitiveInfo, "optional">
              >,
            };
          },
        ),
      ];
    };
  });
};

export const metadataQuickFilter = new QFStageResult(documentQuickFilterStage)
  .add(metadataQuickFilterStage)
  .add(metadataOperationQuickFilterStage)
  .add(supplyFilterValueQuickFilterStage)
  .produce();
