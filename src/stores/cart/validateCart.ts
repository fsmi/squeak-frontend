import type {
  CartInterior,
  Deposit,
  Documents,
  PartialDocument,
} from "@/stores/cart";
import { isObject } from "@/utils/DataParsingService";

export const CART_DEFAULT: CartInterior  = {
  documents: {},
  deposits: [],
  donation: 0,
  returnDeposits: [],
};

const isDeposit = (value: unknown): value is Deposit => {
  if (!isObject(value)) return false;
  return Object.values(value).every((entry) => typeof entry === "string");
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
    deposits:
      "deposits" in value && Array.isArray(value.deposits)
        ? value.deposits.filter(isDeposit)
        : CART_DEFAULT.deposits,
    donation:
      "donation" in value && typeof value.donation === "number"
        ? value.donation
        : CART_DEFAULT.donation,
  };
};
