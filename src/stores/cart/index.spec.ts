import {
  DocumentType,
  Permission,
  type Document,
} from "@/model/generated/graphql";
import type { DeepPick } from "@/utils/DeepPick";
import { createPinia, setActivePinia } from "pinia";
import { ref } from "vue";
import { useCart, type PartialDocument } from ".";

type MinimalDocumentInfo = DeepPick<
  Document,
  "id" | "type" | "lectures.displayName" | "lectures.id" | "semester"
>;
type EffectiveDeposits = ReturnType<typeof useCart>["effectiveDeposits"];

vi.mock("@vue/apollo-composable/compat", async (importOriginal) => {
  const actual = (await importOriginal()) as object;
  return {
    ...actual,
    useQuery: vi.fn(),
    useMutation: vi.fn(() => ({
      loading: ref(false),
      mutate: vi.fn(),
    })),
  };
});
vi.mock("@/stores/auth", () => ({
  useAuth: vi.fn().mockImplementation(() => {
    return vi.fn((target, prop) => {
      if (Object.values(Permission).find((p) => p === prop)) {
        return true;
      }
    });
  }),
}));
vi.mock("@/stores/accounting", () => ({
  useAccounting: vi.fn(),
}));
vi.mock("@/stores/ownTransactions", () => ({
  useOwnTransactions: vi.fn(),
}));
vi.mock("vue-i18n", () => ({
  useI18n: vi.fn().mockImplementation(() => ({
    $t: vi.fn(),
  })),
  createI18n: vi.fn(),
}));
vi.mock("@/i18n", () => ({}));
vi.mock("@/router", () => ({}));
vi.mock("@/stores/toasts", () => ({}));
vi.mock("@/utils/ResultWrapper", () => ({
  useQueryResult: vi.fn(),
  useMutationResult: vi.fn(),
}));

const DOCUMENT1 = "document1";
const DOCUMENT2 = "document2";
const DOCUMENT3 = "document3";
const DOCUMENT4 = "document4";
const DOCUMENT5 = "document5";
const DOCUMENT6 = "document6";
const DOCUMENT7 = "document7";

const LECTURE1 = "lecture1";
const LECTURE2 = "lecture2";
const LECTURE3 = "lecture3";
const LECTURE4 = "lecture4";
const LECTURE5 = "lecture5";
const LECTURE6 = "lecture6";
const LECTURE7 = "lecture7";

describe("Cart Store", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  const cases: {
    documents: MinimalDocumentInfo[];
    expectedDeposits: EffectiveDeposits;
    description: string;
  }[] = [
    {
      documents: [],
      expectedDeposits: [],
      description: "empty cart",
    },
    {
      description: "very simple",
      documents: [
        {
          id: DOCUMENT1,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [{ id: LECTURE1, displayName: LECTURE1 }],
        },
      ],
      expectedDeposits: [{ documents: [DOCUMENT1], lectures: [LECTURE1] }],
    },
    {
      description: "multiple disjoint document/lectures",
      documents: [
        {
          id: DOCUMENT1,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [{ id: LECTURE1, displayName: LECTURE1 }],
        },
        {
          id: DOCUMENT2,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [
            { id: LECTURE2, displayName: LECTURE2 },
            { id: LECTURE3, displayName: LECTURE3 },
          ],
        },
        {
          id: DOCUMENT3,
          semester: "WS2026",
          type: DocumentType.OralReexam,
          lectures: [
            { id: LECTURE4, displayName: LECTURE4 },
            { id: LECTURE5, displayName: LECTURE5 },
          ],
        },
        {
          id: DOCUMENT4,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [{ id: LECTURE1, displayName: LECTURE1 }],
        },
      ],
      expectedDeposits: [
        { documents: [DOCUMENT1, DOCUMENT4], lectures: [LECTURE1] },
        { documents: [DOCUMENT2], lectures: [LECTURE2, LECTURE3] },
        { documents: [DOCUMENT3], lectures: [LECTURE4, LECTURE5] },
      ],
    },
    {
      description: "two different lectures connected by one document of both",
      documents: [
        {
          id: DOCUMENT3,
          semester: "WS2026",
          type: DocumentType.OralReexam,
          lectures: [
            { id: LECTURE1, displayName: LECTURE1 },
            { id: LECTURE2, displayName: LECTURE2 },
          ],
        },
        {
          id: DOCUMENT1,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [{ id: LECTURE1, displayName: LECTURE1 }],
        },
        {
          id: DOCUMENT2,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [{ id: LECTURE2, displayName: LECTURE2 }],
        },
      ],
      expectedDeposits: [
        { documents: [DOCUMENT1, DOCUMENT3], lectures: [LECTURE1] },
        { documents: [DOCUMENT2, DOCUMENT3], lectures: [LECTURE2] },
      ],
    },
    {
      description: "only documents with multiple lectures",
      documents: [
        {
          id: DOCUMENT3,
          semester: "WS2026",
          type: DocumentType.OralReexam,
          lectures: [
            { id: LECTURE1, displayName: LECTURE1 },
            { id: LECTURE2, displayName: LECTURE2 },
          ],
        },
        {
          id: DOCUMENT1,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [
            { id: LECTURE1, displayName: LECTURE1 },
            { id: LECTURE3, displayName: LECTURE3 },
            { id: LECTURE4, displayName: LECTURE4 },
          ],
        },
        {
          id: DOCUMENT2,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [
            { id: LECTURE3, displayName: LECTURE3 },
            { id: LECTURE6, displayName: LECTURE6 },
            { id: LECTURE5, displayName: LECTURE5 },
          ],
        },
      ],
      expectedDeposits: [
        {
          documents: [DOCUMENT3, DOCUMENT1],
          lectures: [LECTURE1, LECTURE2],
        },
        { documents: [DOCUMENT2], lectures: [LECTURE3, LECTURE6, LECTURE5] },
      ],
    },
    {
      description: "possible ",
      documents: [
        {
          id: DOCUMENT3,
          semester: "WS2026",
          type: DocumentType.OralReexam,
          lectures: [
            { id: LECTURE1, displayName: LECTURE1 },
            { id: LECTURE2, displayName: LECTURE2 },
          ],
        },
        {
          id: DOCUMENT1,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [
            { id: LECTURE1, displayName: LECTURE1 },
            { id: LECTURE3, displayName: LECTURE3 },
            { id: LECTURE4, displayName: LECTURE4 },
          ],
        },
        {
          id: DOCUMENT2,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [
            { id: LECTURE3, displayName: LECTURE3 },
            { id: LECTURE6, displayName: LECTURE6 },
            { id: LECTURE5, displayName: LECTURE5 },
          ],
        },
      ],
      expectedDeposits: [
        {
          documents: [DOCUMENT3, DOCUMENT1],
          lectures: [LECTURE1, LECTURE2],
        },
        { documents: [DOCUMENT2], lectures: [LECTURE3, LECTURE6, LECTURE5] },
      ],
    },
    {
      description: "worst case - big overlap",
      documents: [
        {
          id: DOCUMENT1,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [{ id: LECTURE1, displayName: LECTURE1 }],
        },
        {
          id: DOCUMENT2,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [{ id: LECTURE2, displayName: LECTURE2 }],
        },
        {
          id: DOCUMENT3,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [{ id: LECTURE3, displayName: LECTURE3 }],
        },
        {
          id: DOCUMENT4,
          semester: "WS2026",
          type: DocumentType.OralReexam,
          lectures: [
            { id: LECTURE1, displayName: LECTURE1 },
            { id: LECTURE2, displayName: LECTURE2 },
          ],
        },
        {
          id: DOCUMENT5,
          semester: "WS2026",
          type: DocumentType.OralReexam,
          lectures: [
            { id: LECTURE2, displayName: LECTURE2 },
            { id: LECTURE3, displayName: LECTURE3 },
          ],
        },
        {
          id: DOCUMENT6,
          semester: "SS2026",
          type: DocumentType.OralExam,
          lectures: [
            { id: LECTURE1, displayName: LECTURE1 },
            { id: LECTURE3, displayName: LECTURE3 },
            { id: LECTURE4, displayName: LECTURE4 },
          ],
        },
        {
          id: DOCUMENT7,
          semester: "WS2026",
          type: DocumentType.OralReexam,
          lectures: [
            { id: LECTURE1, displayName: LECTURE1 },
            { id: LECTURE2, displayName: LECTURE2 },
            { id: LECTURE3, displayName: LECTURE3 },
            { id: LECTURE5, displayName: LECTURE5 },
            { id: LECTURE6, displayName: LECTURE6 },
            { id: LECTURE7, displayName: LECTURE7 },
          ],
        },
      ],
      expectedDeposits: [
        {
          documents: [DOCUMENT1, DOCUMENT4, DOCUMENT6, DOCUMENT7],
          lectures: [LECTURE1],
        },
        {
          documents: [DOCUMENT2, DOCUMENT4, DOCUMENT5, DOCUMENT7],
          lectures: [LECTURE2],
        },
        {
          documents: [DOCUMENT3, DOCUMENT5, DOCUMENT6, DOCUMENT7],
          lectures: [LECTURE3],
        },
      ],
    },
  ];

  describe("Deposits", () => {
    it.each(cases)(
      "handles $description",
      ({ documents, expectedDeposits }) => {
        const $cart = useCart();
        $cart.addDocument(...(documents as PartialDocument[]));
        expect($cart.effectiveDeposits).toStrictEqual(expectedDeposits);
      },
    );
  });
});
