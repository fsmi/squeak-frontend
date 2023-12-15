import { mdiMinusCircleOutline, mdiSeal, mdiThumbDown } from "@mdi/js";
import { Rating } from "@/model/generated/graphql";

export const RatingToIcon: { [key in Rating]: string } = {
  [Rating.NeedsImprovement]: mdiThumbDown,
  [Rating.Neutral]: mdiMinusCircleOutline,
  [Rating.Excellent]: mdiSeal,
};

export const RatingToLocalizationId: { [key in Rating]: string } = {
  [Rating.NeedsImprovement]: "rating.typeLabels.NeedsImprovement",
  [Rating.Neutral]: "rating.typeLabels.Neutral",
  [Rating.Excellent]: "rating.typeLabels.Excellent",
};

export const RatingToColor: { [key in Rating]: string } = {
  [Rating.NeedsImprovement]: "red darken-2",
  [Rating.Neutral]: "orange darken-2",
  [Rating.Excellent]: "yellow darken-2",
};
