import { DocumentType } from "~/model/generated/graphql";
import { PerDocument } from "./DocumentType";
import {
  FilterOperation,
  FilterValue,
  MetadataInfo,
  MetadataPrimitive,
  MetadataPrimitiveInfo,
  WithValue,
  withSuppliedValue,
} from "./MetadataOperation";
import {
  QFStageResult,
  QuickFilterStage,
  startStage,
  toQFResult,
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

const DocumentQuickFilterMapping: PerDocument<string> = {
  [DocumentType.WrittenExam]: "w",
  [DocumentType.WrittenMock]: "m",
  [DocumentType.OralExam]: "o",
  [DocumentType.OralReexam]: "r",
};

const documentQuickFilterStage: QuickFilterStage<{}, void, DocumentType> = (
  filter,
  world,
) => {
  return startStage<{}, void, DocumentType>(filter, world).generate(
    (filterValue) => {
      return () =>
        Object.entries(DocumentQuickFilterMapping)
          .filter(([, k]) => filterQF(k, filterValue))
          .map(([d, k]) =>
            toQFResult(
              k,
              { type: "literal", label: d },
              () => k === filterValue,
              () => d as DocumentType,
            ),
          );
    },
  );
};

const metadataQuickFilterStage: QuickFilterStage<
  { metadata: Partial<PerDocument<Metadata[]>> },
  DocumentType,
  MetadataPrimitiveInfo
> = (filter, world) => {
  return startStage<
    { metadata: Partial<PerDocument<Metadata[]>> },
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
            { type: "translate", label: `metadata.label.${mdata.key}` },
            () => mdata.key === filterValue,
            () => mdata,
          ),
        );
  });
};

const metadataOperationQuickFilterStage: QuickFilterStage<
  {},
  MetadataPrimitiveInfo,
  { metadata: MetadataPrimitiveInfo; operation: FilterOperation }
> = (filter, world) => {
  return startStage<
    {},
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
            () => op.needsData,
            () => {
              return { metadata, operation: op };
            },
          ),
        );
  });
};

const filterOperationQuickFilterStage: QuickFilterStage<
  {},
  { metadata: MetadataPrimitiveInfo; operation: FilterOperation },
  FilterValue<MetadataPrimitiveInfo>
> = (filter, world) => {
  return startStage<
    {},
    { metadata: MetadataPrimitiveInfo; operation: FilterOperation },
    FilterValue<MetadataPrimitiveInfo>
  >(filter, world).generate((filterValue) => {
    return ({ metadata, operation }) => {
      return [
        toQFResult(
          filterValue,
          { type: "literal", label: filterValue },
          () => {
            if (operation.needsData && !!filterValue && filterValue.length > 0 || !operation.needsData && (!filterValue || filterValue.length === 0)) {
                return true
            } else {
                return false
            }
          },
          () => {
            return {
              operation,
              metadata: withSuppliedValue(
                metadata,
                filterValue,
              ) as WithValue<MetadataPrimitiveInfo>,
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
  .add(filterOperationQuickFilterStage)
  .produce();