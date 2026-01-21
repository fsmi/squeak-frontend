import { DocumentType } from "@/model/generated/graphql";
import type { PerDocument } from "./DocumentType";
import {
  ExtendedFilterOperation,
  GreaterEqualFilterOperation,
  HasFilterOperation,
  NormalFilterOperation,
  type FilterValue,
  type Metadata,
  type MetadataPrimitiveInfo,
  type WithValue,
} from "./MetadataOperation";
import {
  metadataQuickFilter,
  type QuickFilterMetadata,
} from "./MetadataQuickFilter";
import type { QFSuggestion, QuickFilterData } from "./QuickFilter";

const metadata: Partial<
  PerDocument<Pick<Metadata, "key" | "supportsComparison" | "type">[]>
> = {
  ORAL_EXAM: [
    {
      key: "assessor",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "degree",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "exam_kind",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "duration_minutes",
      type: "Int",
      supportsComparison: true,
    },
    {
      key: "grade",
      type: "Float",
      supportsComparison: true,
    },
    {
      key: "result_appropriate",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "recommendation",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "preparation",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "hints_preparation",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "examination_style",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "recommendation_examiner",
      type: "Boolean",
      supportsComparison: false,
    },
    {
      key: "participation",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "hints_behavior",
      type: "String",
      supportsComparison: true,
    },
  ],
  ORAL_REEXAM: [
    {
      key: "assessor",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "degree",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "exam_kind",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "duration_minutes",
      type: "Int",
      supportsComparison: true,
    },
    {
      key: "passed",
      type: "Boolean",
      supportsComparison: false,
    },
    {
      key: "result_appropriate",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "arrangements",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "preparation",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "hints_preparation",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "examination_style",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "materials_preparation",
      type: "String",
      supportsComparison: true,
    },
    {
      key: "hints_behavior",
      type: "String",
      supportsComparison: true,
    },
  ],
};

const world: QuickFilterData<{
  metadata: Partial<PerDocument<QuickFilterMetadata[]>>;
}> = {
  prefix: ":",
  separator: ":",
  data: {
    metadata,
  },
};

const onlyPrefix: QFSuggestion<FilterValue<MetadataPrimitiveInfo>>[] = [
  {
    display: {
      desc: {
        label: DocumentType.WrittenExam,
        type: "literal",
      },
      filter: ":w:",
    },
    state: "incomplete",
  },
  {
    display: {
      desc: {
        label: DocumentType.WrittenMock,
        type: "literal",
      },
      filter: ":m:",
    },
    state: "incomplete",
  },
  {
    display: {
      desc: {
        label: DocumentType.OralReexam,
        type: "literal",
      },
      filter: ":r:",
    },
    state: "incomplete",
  },
  {
    display: {
      desc: {
        label: DocumentType.OralExam,
        type: "literal",
      },
      filter: ":o:",
    },
    state: "incomplete",
  },
  {
    display: {
      desc: {
        label: DocumentType.WrittenTranscript,
        type: "literal",
      },
      filter: ":t:",
    },
    state: "incomplete",
  },
];
const DocumentNotMatching: QFSuggestion<FilterValue<MetadataPrimitiveInfo>>[] =
  [];
const DocumentMatching: QFSuggestion<FilterValue<MetadataPrimitiveInfo>>[] =
  metadata.ORAL_EXAM!.map((meta) => ({
    display: {
      desc: {
        label: `metadata.${meta.key}.label`,
        type: "translate",
      },
      filter: `:o:${meta.key}:`,
    },
    state: "incomplete",
  }));
const MetadataSubsetMatching: QFSuggestion<
  FilterValue<MetadataPrimitiveInfo>
>[] = metadata
  .ORAL_EXAM!.filter(({ key }) => key.startsWith("hi"))
  .map((meta) => ({
    display: {
      desc: {
        label: `metadata.${meta.key}.label`,
        type: "translate",
      },
      filter: `:o:${meta.key}:`,
    },
    state: "incomplete",
  }));
const MetadataMatchingSupportsComparison: QFSuggestion<
  FilterValue<MetadataPrimitiveInfo>
>[] = ExtendedFilterOperation.map((op) => ({
  display: {
    desc: {
      label: op.display,
      type: "literal",
    },
    filter: `:o:degree:${op.display}` + (op.needsData ? ":" : ""),
  },
  state: op.needsData ? "incomplete" : "fulfilled",
}));
const MetadataMatchingNotSupportingComparison: QFSuggestion<
  FilterValue<MetadataPrimitiveInfo>
>[] = NormalFilterOperation.map((op) => ({
  display: {
    desc: {
      label: op.display,
      type: "literal",
    },
    filter:
      `:o:recommendation_examiner:${op.display}` + (op.needsData ? ":" : ""),
  },
  state: op.needsData ? "incomplete" : "fulfilled",
}));

const MatchesOperationNeedingData: (
  value: string,
) => QFSuggestion<FilterValue<Omit<MetadataPrimitiveInfo, "optional">>>[] = (
  value,
) => [
  {
    display: {
      desc: {
        label: value,
        type: "literal",
      },
      filter:
        `:o:degree:${GreaterEqualFilterOperation.display}:${value}`.replaceAll(
          /:*$/g,
          "",
        ),
    },
    state: "fulfilled",
    data: {
      metadata: {
        key: "degree",
        supportsComparison: true,
        type: "String",
        value,
      },
      operation: GreaterEqualFilterOperation,
    },
  },
];

const MatchesOperationNotNeedingData: QFSuggestion<
  FilterValue<MetadataPrimitiveInfo>
>[] = [
  {
    display: {
      desc: {
        label: "has",
        type: "literal",
      },
      filter: `:o:recommendation_examiner:${HasFilterOperation.display}`,
    },
    state: "fulfilled",
    data: {
      metadata: {
        key: "recommendation_examiner",
        supportsComparison: false,
        type: "Boolean",
      } as WithValue<MetadataPrimitiveInfo>,
      operation: HasFilterOperation,
    },
  },
];

describe("MetadataQuickFilter", () => {
  it.each([
    { title: "Only prefix", filter: ":", expected: onlyPrefix },
    {
      title: "No matching DocumentType",
      filter: ":x",
      expected: DocumentNotMatching,
    },
    {
      title: "Matching DocumentType but no metadata",
      filter: ":w",
      expected: [],
    },
    {
      title: "Matching DocumentType",
      filter: ":o",
      expected: DocumentMatching,
    },
    {
      title: "Matching Metadata subset",
      filter: ":o:hi",
      expected: MetadataSubsetMatching,
    },
    { title: "No Matching Metadata", filter: ":o:degree2", expected: [] },
    {
      title: "Matching Metadata supporting comparison",
      filter: ":o:degree",
      ignoreData: true,
      expected: MetadataMatchingSupportsComparison,
    },
    {
      title: "Matching Operation needing Data",
      filter: ":o:degree:gt:abcdefgh",
      expected: MatchesOperationNeedingData("abcdefgh"),
    },
    {
      title: "Matching Operation needing Data but empty",
      filter: ":o:degree:gt:",
      expected: MatchesOperationNeedingData(""),
    },
    {
      title: "Matching Metadata not supporting comparison",
      filter: ":o:recommendation_examiner",
      ignoreData: true,
      expected: MetadataMatchingNotSupportingComparison,
    },
    {
      title: "Matching Operation not needing Data",
      filter: ":o:recommendation_examiner:has",
      expected: MatchesOperationNotNeedingData,
    },
    {
      title: "Matching Operation not needing Data but with value supplied",
      filter: ":o:recommendation_examiner:has:a",
      expected: MatchesOperationNotNeedingData,
    },
  ])("$title", ({ filter, expected, ignoreData }) => {
    const suggestions = metadataQuickFilter(filter, world).map((s) => {
      if (ignoreData) {
        delete s.data;
      }
      return s;
    });
    expect(suggestions).toStrictEqual(expect.arrayContaining(expected));
    expect(expected).toStrictEqual(expect.arrayContaining(suggestions));
  });
});
