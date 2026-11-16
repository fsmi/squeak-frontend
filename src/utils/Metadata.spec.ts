import { DocumentType, type MetadataPair } from "@/model/generated/graphql";
import { useQuery } from "@vue/apollo-composable";
import type { OnResultContext } from "@vue/apollo-composable/dist/useQuery";
import { ref } from "vue";
import { getDocumentMetadata, type GroupedMetadata } from "./Metadata";
import {
  parse,
  parseMetadataPair,
  type InnerMetadata,
  type Metadata,
  type WithValue,
} from "./MetadataOperation";
import { useQueryResult } from "./ResultWrapper";

const metadataResponse = [
  {
    key: "assessor",
    optional: true,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "degree",
    optional: false,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "exam_kind",
    optional: false,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "duration_minutes",
    optional: false,
    supportsComparison: true,
    type: "Int",
  },
  {
    key: "grade",
    optional: true,
    supportsComparison: true,
    type: "Float",
  },
  {
    key: "result_appropriate",
    optional: false,
    supportsComparison: false,
    type: "Boolean",
  },
  {
    key: "result_appropriate_reason",
    optional: true,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "course_list",
    optional: false,
    supportsComparison: false,
    type: "[(String, String, Int, String)]",
  },
  {
    key: "recommendation_lecture",
    optional: false,
    supportsComparison: false,
    type: "Boolean",
  },
  {
    key: "recommendation_reason",
    optional: false,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "preparation",
    optional: false,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "hints_preparation",
    optional: true,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "examination_style",
    optional: false,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "recommendation_examiner",
    optional: false,
    supportsComparison: false,
    type: "Boolean",
  },
  {
    key: "participation",
    optional: false,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "hints_behavior",
    optional: true,
    supportsComparison: true,
    type: "String",
  },
];

const expectedParsedMetadata: Metadata[] = [
  { key: "assessor", optional: true, supportsComparison: true, type: "String" },
  { key: "degree", optional: false, supportsComparison: true, type: "String" },
  {
    key: "exam_kind",
    optional: false,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "duration_minutes",
    optional: false,
    supportsComparison: true,
    type: "Int",
  },
  { key: "grade", optional: true, supportsComparison: true, type: "Float" },
  {
    key: "result_appropriate",
    optional: false,
    supportsComparison: false,
    type: "Boolean",
  },
  {
    key: "result_appropriate_reason",
    optional: true,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "course_list",
    optional: false,
    supportsComparison: false,
    type: "List",
    value: [
      {
        type: "Tuple",
        value: [
          { type: "String" },
          { type: "String" },
          { type: "Int" },
          { type: "String" },
        ],
      },
    ],
  },
  {
    key: "recommendation_lecture",
    optional: false,
    supportsComparison: false,
    type: "Boolean",
  },
  {
    key: "recommendation_reason",
    optional: false,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "preparation",
    optional: false,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "hints_preparation",
    optional: true,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "examination_style",
    optional: false,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "recommendation_examiner",
    optional: false,
    supportsComparison: false,
    type: "Boolean",
  },
  {
    key: "participation",
    optional: false,
    supportsComparison: true,
    type: "String",
  },
  {
    key: "hints_behavior",
    optional: true,
    supportsComparison: true,
    type: "String",
  },
];

const expectedGroupedMetadata: GroupedMetadata = {
  String: [
    {
      key: "participation",
      optional: false,
      supportsComparison: true,
      type: "String",
    },
    {
      key: "hints_behavior",
      optional: true,
      supportsComparison: true,
      type: "String",
    },
    {
      key: "recommendation_reason",
      optional: false,
      supportsComparison: true,
      type: "String",
    },
    {
      key: "preparation",
      optional: false,
      supportsComparison: true,
      type: "String",
    },
    {
      key: "hints_preparation",
      optional: true,
      supportsComparison: true,
      type: "String",
    },
    {
      key: "examination_style",
      optional: false,
      supportsComparison: true,
      type: "String",
    },
    {
      key: "result_appropriate_reason",
      optional: true,
      supportsComparison: true,
      type: "String",
    },
    {
      key: "assessor",
      optional: true,
      supportsComparison: true,
      type: "String",
    },
    {
      key: "degree",
      optional: false,
      supportsComparison: true,
      type: "String",
    },
    {
      key: "exam_kind",
      optional: false,
      supportsComparison: true,
      type: "String",
    },
  ],
  Boolean: [
    {
      key: "recommendation_examiner",
      optional: false,
      supportsComparison: false,
      type: "Boolean",
    },
    {
      key: "recommendation_lecture",
      optional: false,
      supportsComparison: false,
      type: "Boolean",
    },
    {
      key: "result_appropriate",
      optional: false,
      supportsComparison: false,
      type: "Boolean",
    },
  ],
  Float: [
    { key: "grade", optional: true, supportsComparison: true, type: "Float" },
  ],
  Int: [
    {
      key: "duration_minutes",
      optional: false,
      supportsComparison: true,
      type: "Int",
    },
  ],
  List: [
    {
      key: "course_list",
      optional: false,
      supportsComparison: false,
      type: "List",
      value: [
        {
          type: "Tuple",
          value: [
            { type: "String" },
            { type: "String" },
            { type: "Int" },
            { type: "String" },
          ],
        },
      ],
    },
  ],
};

const cases = metadataResponse.map((response, i) => ({
  response,
  title: response.key,
  expected: expectedParsedMetadata[i],
}));
describe("Parsing each Metadatum", () => {
  it.each(cases)("$title", ({ response, expected }) => {
    const parsed = parse(response.type);
    expect(parsed.state).toBe("Success");
    const parsedWithData = { ...response, ...(parsed.result as InnerMetadata) };
    expect(parsedWithData).toStrictEqual(expected);
  });
});

vi.mock("@vue/apollo-composable", async (importOriginal) => {
  const actual = (await importOriginal()) as object;
  return {
    ...actual,
    useQuery: vi.fn(),
  };
});
vi.mock("@/stores/auth", () => ({}));
vi.mock("@/router", () => ({}));
vi.mock("@/stores/toasts", () => ({}));
vi.mock("@/utils/ResultWrapper", () => ({
  useQueryResult: vi.fn(),
}));

describe("getDocumentMetadata", () => {
  it("correctly constructs data", async () => {
    const mockOralMetadataResponse = {
      data: {
        config: {
          documents: {
            metadataDefinition: metadataResponse,
          },
        },
      },
    };
    vi.mocked(useQuery).mockReturnValue({
      result: ref(mockOralMetadataResponse),
      loading: ref(false),
      error: ref(null),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);
    vi.mocked(useQueryResult).mockImplementation((query, onResult) =>
      Promise.resolve(
        onResult(
          mockOralMetadataResponse.data,
          undefined as unknown as OnResultContext,
        ),
      ),
    );
    const result = await getDocumentMetadata(DocumentType.OralExam);
    expect(result.documentType).toEqual(DocumentType.OralExam);
    expect(result.metadata).toStrictEqual(expectedParsedMetadata);
    Object.keys(expectedParsedMetadata).forEach((key) => {
      expect(result.grouped[key as keyof GroupedMetadata]).toEqual(
        expect.arrayContaining(
          expectedGroupedMetadata[key as keyof GroupedMetadata] ?? [],
        ),
      );
    });
  });
});

const withValueMetadaResponse: MetadataPair[] = [
  {
    key: "assessor",
    value: {
      json: '"Peter Reimann"',
    },
    type: "String",
    __typename: "MetadataPair",
  },
  {
    key: "degree",
    value: {
      json: '"B. Sc. Informatik"',
    },
    type: "String",
    __typename: "MetadataPair",
  },
  {
    key: "exam_kind",
    value: {
      json: '"Bachelor\'s examination"',
    },
    type: "String",
    __typename: "MetadataPair",
  },
  {
    key: "duration_minutes",
    value: {
      json: "25",
    },
    type: "Int",
    __typename: "MetadataPair",
  },
  {
    key: "grade",
    value: {
      json: "4.0",
    },
    type: "Float",
    __typename: "MetadataPair",
  },
  {
    key: "result_appropriate",
    value: {
      json: "false",
    },
    type: "Boolean",
    __typename: "MetadataPair",
  },
  {
    key: "result_appropriate_reason",
    value: {
      json: '"Yes, i made a few mistakes because i was nervous"',
    },
    type: "String",
    __typename: "MetadataPair",
  },
  {
    key: "course_list",
    value: {
      json: '[["Datenbanksysteme", "Klemens B\\u00f6hm (IPD)", 2026, "Sometimes (25% - 49%)"]]',
    },
    type: "[(String, String, Int, String)]",
    __typename: "MetadataPair",
  },
  {
    key: "recommendation_lecture",
    value: {
      json: "false",
    },
    type: "Boolean",
    __typename: "MetadataPair",
  },
  {
    key: "recommendation_reason",
    value: {
      json: '"It\\u2019s a mandatory course for informatiker"',
    },
    type: "String",
    __typename: "MetadataPair",
  },
  {
    key: "preparation",
    value: {
      json: '"1 Tag"',
    },
    type: "String",
    __typename: "MetadataPair",
  },
  {
    key: "hints_preparation",
    value: {
      json: '"\\u00dcbungsblatt ist die beste"',
    },
    type: "String",
    __typename: "MetadataPair",
  },
  {
    key: "examination_style",
    value: {
      json: '"He gives stress but also helpful"',
    },
    type: "String",
    __typename: "MetadataPair",
  },
  {
    key: "recommendation_examiner",
    value: {
      json: "false",
    },
    type: "Boolean",
    __typename: "MetadataPair",
  },
  {
    key: "participation",
    value: {
      json: '"Yes."',
    },
    type: "String",
    __typename: "MetadataPair",
  },
  {
    key: "hints_behavior",
    value: {
      json: '"Laut Denken"',
    },
    type: "String",
    __typename: "MetadataPair",
  },
];

const expectedParsedMetadataWithValue: WithValue<Metadata>[] = [
  {
    key: "assessor",
    optional: true,
    supportsComparison: true,
    type: "String",
    value: "Peter Reimann",
  },
  {
    key: "degree",
    optional: false,
    supportsComparison: true,
    type: "String",
    value: "B. Sc. Informatik",
  },
  {
    key: "exam_kind",
    optional: false,
    supportsComparison: true,
    type: "String",
    value: "Bachelor's examination",
  },
  {
    key: "duration_minutes",
    optional: false,
    supportsComparison: true,
    type: "Int",
    value: 25,
  },
  {
    key: "grade",
    optional: true,
    supportsComparison: true,
    type: "Float",
    value: 4.0,
  },
  {
    key: "result_appropriate",
    optional: false,
    supportsComparison: false,
    type: "Boolean",
    value: false,
  },
  {
    key: "result_appropriate_reason",
    optional: true,
    supportsComparison: true,
    type: "String",
    value: "Yes, i made a few mistakes because i was nervous",
  },
  {
    key: "course_list",
    optional: false,
    supportsComparison: false,
    type: "List",
    value: [
      {
        type: "Tuple",
        value: [
          { type: "String", value: "Datenbanksysteme" },
          { type: "String", value: "Klemens Böhm (IPD)" },
          { type: "Int", value: 2026 },
          { type: "String", value: "Sometimes (25% - 49%)" },
        ],
      },
    ],
  },
  {
    key: "recommendation_lecture",
    optional: false,
    supportsComparison: false,
    type: "Boolean",
    value: false,
  },
  {
    key: "recommendation_reason",
    optional: false,
    supportsComparison: true,
    type: "String",
    value: "It’s a mandatory course for informatiker",
  },
  {
    key: "preparation",
    optional: false,
    supportsComparison: true,
    type: "String",
    value: "1 Tag",
  },
  {
    key: "hints_preparation",
    optional: true,
    supportsComparison: true,
    type: "String",
    value: "Übungsblatt ist die beste",
  },
  {
    key: "examination_style",
    optional: false,
    supportsComparison: true,
    type: "String",
    value: "He gives stress but also helpful",
  },
  {
    key: "recommendation_examiner",
    optional: false,
    supportsComparison: false,
    type: "Boolean",
    value: false,
  },
  {
    key: "participation",
    optional: false,
    supportsComparison: true,
    type: "String",
    value: "Yes.",
  },
  {
    key: "hints_behavior",
    optional: true,
    supportsComparison: true,
    type: "String",
    value: "Laut Denken",
  },
];

const casesWithValue = withValueMetadaResponse.map((response, i) => ({
  response,
  title: response.key,
  expected: expectedParsedMetadataWithValue[i],
  i,
}));
describe("Parsing each Metadatum with value", () => {
  it.each(casesWithValue)("$title", ({ response, expected, i }) => {
    const parsedPair = parseMetadataPair(response, expectedParsedMetadata[i]);
    expect(parsedPair).toStrictEqual(expected);
  });
});
