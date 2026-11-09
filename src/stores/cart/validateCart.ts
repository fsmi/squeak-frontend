import type {
  CartInterior,
  Documents,
  PartialDocument,
  ReturnDeposit,
} from "@/stores/cart";
import { isObject } from "@/utils/DataParsingService";

export const CART_DEFAULT: CartInterior = {
  customerId: undefined,
  documents: {},
  excludeDeposits: {},
  extraDeposits: [],
  donation: 0,
  returnDeposits: [],
};

const isExludeDeposit = (
  value: unknown,
): value is CartInterior["excludeDeposits"] => {
  if (!isObject(value)) return false;
  return Object.entries(value).every(
    ([k, v]) =>
      typeof k === "string" &&
      Array.isArray(v) &&
      v.every((entry) => typeof entry === "string"),
  );
};

const isReturnDeposit = (value: unknown): value is ReturnDeposit => {
  if (!isObject(value)) return false;
  return Object.values(value).every(
    (entry) =>
      "deposit" in entry &&
      "id" in entry.deposit &&
      typeof entry.deposit.id === "string" &&
      "tag" in entry.deposit &&
      typeof entry.deposit.tag === "string" &&
      "value" in entry.deposit &&
      typeof entry.deposit.value === "number" &&
      (!("upload" in entry) ||
        ("id" in entry.upload &&
          typeof entry.upload.id === "string" &&
          "tag" in entry.upload &&
          typeof entry.upload.tag === "string" &&
          "rewardAvailable" in entry.upload &&
          typeof entry.upload.rewardAvailable === "boolean" &&
          "reward" in entry.upload &&
          typeof entry.upload.reward === "boolean" &&
          "lectureIds" in entry.upload &&
          Array.isArray(entry.upload.lectureIds) &&
          entry.upload.lectureIds.every(
            (id: unknown) => typeof id === "string",
          ) &&
          "state" in entry.upload &&
          typeof entry.upload.state === "string")),
  );
};

const isPartialDocument = (value: unknown): value is PartialDocument => {
  return (
    isObject(value) &&
    "id" in value &&
    "type" in value &&
    "numPages" in value &&
    "examiners" in value &&
    Array.isArray(value.examiners) &&
    "lectures" in value &&
    Array.isArray(value.lectures)
  );
};

const filterNonDocumentEntries = (value: {
  [key: string]: unknown;
}): Documents => {
  const keys = Object.keys(value);
  keys.forEach((key) => {
    if (!isPartialDocument(value[key])) {
      delete value[key];
    }
  });
  return value as Documents;
};

export const verifyAndCompleteCartInterior = (value: unknown): CartInterior => {
  if (!isObject(value)) return CART_DEFAULT;
  return {
    documents:
      "documents" in value &&
      isObject(value.documents) &&
      !Array.isArray(value.documents)
        ? filterNonDocumentEntries(<{ [key: string]: unknown }>value.documents)
        : CART_DEFAULT.documents,
    excludeDeposits:
      "excludeDeposits" in value &&
      isObject(value.excludeDeposits) &&
      !Array.isArray(value.excludeDeposits) &&
      isExludeDeposit(value.excludeDeposits)
        ? value.excludeDeposits
        : CART_DEFAULT.excludeDeposits,
    extraDeposits:
      "extraDeposits" in value &&
      Array.isArray(value.extraDeposits) &&
      value.extraDeposits.every((entry) => typeof entry === "string")
        ? value.extraDeposits
        : CART_DEFAULT.extraDeposits,
    donation:
      "donation" in value && typeof value.donation === "number"
        ? value.donation
        : CART_DEFAULT.donation,
    returnDeposits:
      "returnDeposits" in value && Array.isArray(value.returnDeposits)
        ? value.returnDeposits.filter(isReturnDeposit)
        : CART_DEFAULT.returnDeposits,
    customerId:
      "customerId" in value && typeof value.customerId === "string"
        ? value.customerId
        : undefined
  };
};
