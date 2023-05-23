import { DocumentType } from "~/model/generated/graphql";
import { Deposit, DocumentGroup, PartialDocument } from "~/plugins/cart/index";
import { getCombinedNameString } from "~/utils/DataParsingService";

const countOccurrences = (arr: string[]) => {
  const occurrences = new Map<string, number>();

  arr.forEach((elem) =>
    occurrences.set(elem, 1 + (occurrences.get(elem) ?? 0))
  );

  // Sort in descending order
  return new Map([...occurrences.entries()].sort((a, b) => b[1] - a[1]));
};

export const groupDocuments = (
  documents: PartialDocument[],
  deposits: Deposit[]
): DocumentGroup[] => {
  //All deposits, which still have to be sorted to a group
  const leftOverDeposits: Deposit[] = JSON.parse(JSON.stringify(deposits));

  //Documents sorted in written or oral
  const cartDocuments = documents.reduce<{
    written: PartialDocument[];
    oral: PartialDocument[];
  }>(
    (value, doc) => {
      if (
        [DocumentType.WrittenExam, DocumentType.WrittenMock].includes(doc.type)
      ) {
        value.written.push(doc);
        return value;
      }
      value.oral.push(doc);
      return value;
    },
    { written: [], oral: [] }
  );
  const writtenGroup: DocumentGroup | undefined =
    cartDocuments.written.length !== 0
      ? {
          documents: cartDocuments.written.map<PartialDocument>((doc) => doc),
          name: getCombinedNameString(
            cartDocuments.written.flatMap((doc) => doc.lectures)
          ),
          type: DocumentType.WrittenExam,
        }
      : undefined;

  const oralGroups: DocumentGroup[] = [];

  // List of lectureIds sorted by occurrence descending
  const oralLectureCounts = countOccurrences(
    cartDocuments.oral.flatMap((doc) => doc.lectures).map((lec) => lec.id)
  );

  for (const lecture of oralLectureCounts.keys()) {
    // Split the list of oral documents in two parts based on whether they belong to 'lecture' or not
    const [hasLecture, rest] = cartDocuments.oral.reduce<
      [PartialDocument[], PartialDocument[]]
    >(
      (result, document: PartialDocument) => {
        result[
          document.lectures.map((lec) => lec.id).includes(lecture) ? 0 : 1
        ].push(document);
        return result;
      },
      [[], []]
    );

    if (hasLecture.length == 0) continue;

    // Find a deposit, which includes the current dominant lecture. (The dominant lecture can't appear in any other group, because all documents, that feature this lecture are in the 'hasLecture' group
    // If no such deposit exists, take the first deposit, which has all its lectures covered by the given group.
    const deposit =
      leftOverDeposits.find((dep) => Object.keys(dep).includes(lecture)) ??
      leftOverDeposits.find((dep) =>
        Object.keys(dep).every((lecId) =>
          hasLecture
            .flatMap((doc) => doc.lectures)
            .map((lec) => lec.id)
            .includes(lecId)
        )
      );

    // remove the selected deposit from the 'leftOverDeposits'
    if (deposit) {
      leftOverDeposits.splice(leftOverDeposits.indexOf(deposit), 1);
    }
    oralGroups.push({
      name: getCombinedNameString(hasLecture.flatMap((doc) => doc.lectures)),
      deposit,
      type: DocumentType.OralExam,
      documents: hasLecture,
    });

    cartDocuments.oral = rest;
  }
  oralGroups.sort((group1, group2) => {
    return group1.name <= group2.name ? -1 : 1;
  });

  //Add all deposits to the groups, which hasn't been sorted to documents yet
  leftOverDeposits.forEach((dep) =>
    oralGroups.push({
      name: Object.values(dep).join(", "),
      deposit: dep,
      type: DocumentType.OralExam,
      documents: [],
    })
  );

  if (writtenGroup) return [writtenGroup, ...oralGroups];
  return oralGroups;
};
