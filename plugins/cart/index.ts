import { defineNuxtPlugin } from "#app";
import {
  DocumentType,
  type Document,
  type Lecture,
  type Scalars,
} from "~/model/generated/graphql";
import { Cart } from "~/plugins/cart/cart";
import type { DeepPick } from "~/utils/DeepPick";

type LectureId = Scalars["LectureId"]["output"];
// One Deposit maps LectureIds to LectureNames.
export type Deposit = { [key: LectureId]: Lecture["displayName"] };
export type Documents = {
  [key: Scalars["DocumentId"]["output"]]: PartialDocument;
};
export interface CartInterior {
  documents: Documents;
  deposits: Deposit[];
  donation: Scalars["Money"]["output"];
}
export type PartialDocument = DeepPick<
  Document,
  | "id"
  | "type"
  | "numPages"
  | "examiners.displayName"
  | "lectures.displayName"
  | "lectures.id"
  | "semester"
>;

export interface DocumentGroup {
  name: string;
  type: DocumentType;
  documents: PartialDocument[];
  deposit?: Deposit;
}

export default defineNuxtPlugin(() => {
  return {
    provide: {
      useCart: Cart.instance(),
    },
  };
});
