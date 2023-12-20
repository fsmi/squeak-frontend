import { metadataQuickFilter } from "./MetadataQuickFilter";

const metadata: Partial<PerDocument<Metadata[]>> = {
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

const world: QuickFilterData<{metadata: Partial<PerDocument<Metadata[]>>}> = {
  prefix: ':',
  separator: ':',
  data: {
    metadata
  }
};
describe("MetadataQuickFilter", () => {
  it("Only prefix", () => {
    expect({}).toBe(metadataQuickFilter(":", world))
  })
});
