import { SolutionType } from "@/model/generated/graphql";
import {
  mdiCheckCircleOutline,
  mdiCloseCircleOutline,
  mdiHelpCircleOutline,
} from "@mdi/js";

export const SolutionTypeToIcon: { [key in SolutionType]: string } = {
  [SolutionType.None]: mdiCloseCircleOutline,
  [SolutionType.Official]: mdiCheckCircleOutline,
  [SolutionType.Unofficial]: mdiHelpCircleOutline,
};

export const SolutionTypeToLocalizationId: { [key in SolutionType]: string } = {
  [SolutionType.None]: "solutions.typeLabels.none",
  [SolutionType.Official]: "solutions.typeLabels.official",
  [SolutionType.Unofficial]: "solutions.typeLabels.unofficial",
};
