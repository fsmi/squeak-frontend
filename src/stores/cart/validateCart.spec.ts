import { DocumentType } from "@/model/generated/graphql";
import { CART_DEFAULT, verifyAndCompleteCartInterior } from "./validateCart";

describe("verifyAndCompleteCartInterior", () => {
  it.each([
    null,
    undefined,
    {},
    { doesNotExist: "value" },
    { extraDeposits: "NotANumber" },
    { extraDeposits: null },
    { deposit: 0 },
    { documents: {} },
    { documents: [] },
    { extraDeposits: {} },
    { extraDeposits: [] },
    { deposit: {} },
    { deposit: [] },
  ])("returns default if %s is given", (given) => {
    expect(verifyAndCompleteCartInterior(given)).toEqual(CART_DEFAULT);
  });

  it("loads deposit", () => {
    expect(verifyAndCompleteCartInterior({ donation: 50000 })).toEqual({
      ...CART_DEFAULT,
      donation: 50000,
    });
  });
  const testDocument = {
    id: "testId",
    type: DocumentType.WrittenMock,
    numPages: 42,
    examiners: [{ displayName: "mockExaminerName" }],
    lectures: [
      {
        displayName: "mockLectureName",
        id: "mockLectureId",
      },
    ],
  };

  it("does not filters correct documents", () => {
    expect(
      verifyAndCompleteCartInterior({ documents: { testId: testDocument } }),
    ).toEqual({ ...CART_DEFAULT, documents: { testId: testDocument } });
  });

  it.each(Object.keys(testDocument))(
    "filters documents if %s is missing",
    (key) => {
      const mockTestDocument = JSON.parse(JSON.stringify(testDocument));
      delete mockTestDocument[key];

      expect(
        verifyAndCompleteCartInterior({
          documents: { testId: mockTestDocument },
        }),
      ).toEqual(CART_DEFAULT);
    },
  );

  it.each([
    { id: 0 },
    { id: { id: "name" } },
    { id: [] },
    { id: null },
    { id: undefined },
    "id",
    undefined,
    null,
    42,
  ])("filters faulty exclude deposits %s ", (deposit) => {
    expect(
      verifyAndCompleteCartInterior({
        excludeDeposits: [deposit],
      }),
    ).toEqual(CART_DEFAULT);
  });
});
