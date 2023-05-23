import { ref, Ref } from "vue";
import { Cart } from "~/plugins/cart/cart";
import {
  CartInterior,
  Deposit,
  Documents,
  PartialDocument,
} from "~/plugins/cart/index";
import { isObject } from "~/utils/DataParsingService";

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
    "examiner" in value &&
    isObject(value.examiner) &&
    "displayName" in value.examiner &&
    "lectures" in value &&
    isObject(value.lectures) &&
    "displayName" in value.lectures &&
    "id" in value.lectures
  );
};

const filterNonDocumentEntries = (value: {
  [key: string]: unknown;
}): Documents => {
  const keys = Object.keys(value);
  keys.forEach((key) => {
    if (!isPartialDocument(value[key])) delete value[key];
  });
  return value as Documents;
};

export const verifyAndWrapCartInterior = (
  value: unknown
): Ref<CartInterior> => {
  const cartDefault = Cart.default();
  if (!isObject(value)) return ref(cartDefault);

  return ref({
    documents:
      "documents" in value && isObject(value.documents)
        ? filterNonDocumentEntries(<{ [key: string]: unknown }>value.documents)
        : cartDefault.documents,
    deposits:
      "deposits" in value && Array.isArray(value.deposits)
        ? value.deposits.filter(isDeposit)
        : cartDefault.deposits,
    donation:
      "donation" in value && typeof value.donation === "number"
        ? value.donation
        : cartDefault.donation,
  });
};
