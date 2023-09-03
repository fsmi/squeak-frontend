import { Rating } from "~/model/generated/graphql";
import { mdiSeal, mdiThumbDown } from "@mdi/js";

export const RatingToIcon: { [key in Rating]: string } = {
  [Rating.NeedsImprovement]: mdiThumbDown,
  [Rating.Neutral]: "",
  [Rating.Excellent]: mdiSeal,
};

export const RatingToLocalizationId: { [key in Rating]: string } = {
  [Rating.NeedsImprovement]: "rating.typeLabels.NeedsImprovement",
  [Rating.Neutral]: "rating.typeLabels.Neutral",
  [Rating.Excellent]: "rating.typeLabels.Excellent",
};
