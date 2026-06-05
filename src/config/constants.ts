import { DocumentType } from "@/model/generated/graphql";
import { toMoneyValue } from "@/utils/DataParsingService";
import type { PerDocument } from "@/utils/DocumentType";
import type { Semester } from "@/utils/Semester";

export const secondsInADay = 86400;
export const highDonationLimit = toMoneyValue(5)[0];
export const firstSemester: Semester = "WS 2013";
export const protocolTemplatesHref =
  "https://www.fsmi.org/studium/pruefungen/muendliche-pruefungen/#Protokoll-vorlagen";
export const maxLectureChipLength = 30;
export const defaultAbbreviationLength = 20;

export const documentDetailMetadataOrder: PerDocument<
  { key: string; sm?: number; md?: number }[]
> = {
  ORAL_EXAM: [
    { key: "grade", sm: 6, md: 4 },
    { key: "result_appropriate", sm: 6, md: 4 },
    { key: "degree", sm: 6, md: 4 },
    { key: "examKind", sm: 6, md: 4 },
    { key: "duration_minutes", sm: 6, md: 4 },
    { key: "assessor", sm: 6, md: 4 },
    { key: "recommendation_examiner", sm: 6, md: 4 },
    { key: "course_list", sm: 12, md: 12 },
    { key: "recommendation", sm: 12, md: 12 },
    { key: "participation", sm: 12, md: 12 },
    { key: "examination_style", sm: 12, md: 12 },
    { key: "preparation", sm: 12, md: 12 },
    { key: "hints_preparation", sm: 12, md: 12 },
    { key: "hints_behavior", sm: 12, md: 12 },
  ],
  ORAL_REEXAM: [
    { key: "grade", sm: 6, md: 4 },
    { key: "result_appropriate", sm: 6, md: 4 },
    { key: "degree", sm: 6, md: 4 },
    { key: "examKind", sm: 6, md: 4 },
    { key: "duration_minutes", sm: 6, md: 4 },
    { key: "assessor", sm: 6, md: 4 },
    { key: "recommendation_examiner", sm: 6, md: 4 },
    { key: "course_list", sm: 12, md: 12 },
    { key: "recommendation", sm: 12, md: 12 },
    { key: "participation", sm: 12, md: 12 },
    { key: "examination_style", sm: 12, md: 12 },
    { key: "preparation", sm: 12, md: 12 },
    { key: "hints_preparation", sm: 12, md: 12 },
    { key: "hints_behavior", sm: 12, md: 12 },
  ],
  WRITTEN_EXAM: [],
  WRITTEN_MOCK: [],
  WRITTEN_TRANSCRIPT: [],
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
