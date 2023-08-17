import { DocumentType } from "~/model/generated/graphql";
import { CART_DEFAULT, verifyAndCompleteCartInterior } from "./validateCart";

describe("verifyAndCompleteCartInterior", () => {
  it.each([
    null,
    undefined,
    {},
    { doesNotExist: "value" },
    { deposits: "NotANumber" },
    { deposits: null },
    { deposit: 0 },
    { documents: {} },
    { documents: [] },
    { deposits: {} },
    { deposits: [] },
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
  ])("filters faulty deposit %s ", (deposit) => {
    expect(
      verifyAndCompleteCartInterior({
        deposits: [deposit],
      }),
    ).toEqual(CART_DEFAULT);
  });

  it("does not filters correct deposits", () => {
    const correctDeposits = [
      { id1: "name1" },
      { id1: "name1" },
      { id1: "name1", id2: "name2" },
    ];
    expect(
      verifyAndCompleteCartInterior({ deposits: correctDeposits }),
    ).toEqual({ ...CART_DEFAULT, deposits: correctDeposits });
  });
});
