import { DocumentType } from "@/model/generated/graphql";
import { toMoneyValue } from "@/utils/DataParsingService";
import type { PerDocument } from "@/utils/DocumentType";
import type { Semester } from "@/utils/Semester";
import type { InternalThemeDefinition } from "vuetify/lib/composables/theme.mjs";

export const secondsInADay = 86400;
export const highDonationLimit = toMoneyValue(5)[0];
export const firstSemester: Semester = "WS 2013";
export const protocolTemplatesHref =
  "https://www.fsmi.org/studium/pruefungen/muendliche-pruefungen/#Protokoll-vorlagen";
export const maxLectureChipLength = 30;
export const defaultAbbreviationLength = 20;

export const metadataAdministrationDisplaySize: PerDocument<{
  [key: string]: { sm?: number; md?: number };
}> = {
  ORAL_EXAM: {
    grade: { sm: 12, md: 4 },
    result_appropriate: { sm: 12, md: 6 },
    result_appropriate_reason: { sm: 12, md: 6 },
    degree: { sm: 12, md: 6 },
    exam_kind: { sm: 12, md: 6 },
    duration_minutes: { sm: 12, md: 4 },
    assessor: { sm: 12, md: 4 },
    recommendation_examiner: { sm: 12, md: 6 },
    recommendation_lecture: { sm: 12, md: 6 },
    recommendation_reason: { sm: 12, md: 12 },
    course_list: { sm: 12, md: 12 },
    recommendation: { sm: 12, md: 12 },
    participation: { sm: 12, md: 12 },
    examination_style: { sm: 12, md: 6 },
    preparation: { sm: 12, md: 6 },
    hints_preparation: { sm: 12, md: 6 },
    hints_behavior: { sm: 12, md: 6 },
  },
  ORAL_REEXAM: {
    degree: { sm: 12, md: 6 },
    exam_kind: { sm: 12, md: 6 },
    duration_minutes: { sm: 12, md: 6 },
    assessor: { sm: 12, md: 6 },
    arrangements: { sm: 12, md: 12 },
    recommendation_examiner: { sm: 12, md: 4 },
    course_list: { sm: 12, md: 12 },
    recommendation: { sm: 12, md: 12 },
    participation: { sm: 12, md: 12 },
    examination_style: { sm: 12, md: 6 },
    preparation: { sm: 12, md: 6 },
    hints_preparation: { sm: 12, md: 6 },
    hints_behavior: { sm: 12, md: 6 },
    materials_preparation: { sm: 12, md: 12 },
    passed: { sm: 12, md: 6 },
    result_appropriate: { sm: 6, md: 6 },
    result_appropriate_reason: { sm: 12, md: 12 },
  },
  WRITTEN_EXAM: {},
  WRITTEN_MOCK: {},
  WRITTEN_TRANSCRIPT: {},
};

export const metadataAdministrationGroupedOrder: Partial<
  PerDocument<[string, string[]][]>
> = {
  [DocumentType.OralExam]: [
    ["personalOralExam", ["degree", "exam_kind"]],
    ["courseInformationOralExam", ["participation", "course_list"]],
    ["preparationOralExam", ["preparation", "hints_preparation"]],
    [
      "examInformationOralExam",
      [
        "duration_minutes",
        "grade",
        "assessor",
        "result_appropriate",
        "result_appropriate_reason",
        "hints_behavior",
        "examination_style",
        "recommendation_examiner",
        "recommendation_lecture",
        "recommendation_reason",
      ],
    ],
  ],
  [DocumentType.OralReexam]: [
    ["personalOralReExam", ["degree", "exam_kind"]],
    [
      "courseInformationOralReExam",
      ["course_list", "examination_style", "hints_behavior", "arrangements"],
    ],
    [
      "preparationOralReExam",
      ["preparation", "hints_preparation", "materials_preparation"],
    ],
    [
      "examInformationOralReExam",
      [
        "duration_minutes",
        "assessor",
        "passed",
        "result_appropriate",
        "result_appropriate_reason",
      ],
    ],
  ],
};

export const metadataGroupedOrder: Partial<PerDocument<[string, string[]][]>> =
  {
    [DocumentType.OralExam]: [
      ["personalOralExam", ["degree", "exam_kind"]],
      ["courseInformationOralExam", ["participation", "course_list"]],
      ["preparationOralExam", ["preparation", "hints_preparation"]],
      [
        "examInformationOralExam",
        [
          "duration_minutes",
          "examination_style",
          "recommendation_examiner",
          "recommendation_lecture",
          "recommendation_reason",
          "assessor",
          "grade",
          "result_appropriate",
          "result_appropriate_reason",
          "hints_behavior",
        ],
      ],
    ],
    [DocumentType.OralReexam]: [
      ["personalOralReExam", ["degree", "exam_kind"]],
      [
        "courseInformationOralReExam",
        ["course_list", "arrangements", "examination_style", "hints_behavior"],
      ],
      [
        "preparationOralReExam",
        ["preparation", "materials_preparation", "hints_preparation"],
      ],
      [
        "examInformationOralReExam",
        [
          "assessor",
          "duration_minutes",
          "passed",
          "result_appropriate",
          "result_appropriate_reason",
        ],
      ],
    ],
  };

export const degreeKinds = ["B. Sc.", "M. Sc.", "B. Ed.", "M. Ed."];
export const degreePrograms = [
  "Informatik",
  "Mathematik",
  "Wirtschaftsmathematik",
  "Wirtschaftsinformatik",
  "Computer Science",
  "Computational and Data Science",
];

type AuthProviderThemeConfig = (theme: InternalThemeDefinition) => {
  img: string;
  color: string;
};
export const authProviderConfig: { [key: string]: AuthProviderThemeConfig } = {
  kit: () => ({
    img: "/img/uni-login.svg",
    color: "#00876c",
  }),
  fsmi: () => ({
    img: "/img/logo-no-text-black.svg",
    color: "primary-lighten-2",
  }),
};
