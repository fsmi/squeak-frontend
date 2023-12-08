import { useNuxtApp } from "#app";
import { useMutation } from "@vue/apollo-composable";
import { toastError } from "~/composables/ResultWrapper";
import { graphql } from "~/model/generated";
import type { CreateOrderMutationVariables } from "~/model/generated/graphql";
import { moneyValueToString } from "~/utils/DataParsingService";
export const createOrder = async (
  documentIds: CreateOrderMutationVariables["documentIds"],
  tag: string,
) => {
  const createOrderMutation = useMutation(
    graphql(`
      mutation createOrder($documentIds: [DocumentId!]!, $tag: String) {
        __typename
        createOrder(documentIds: $documentIds, tag: $tag) {
          __typename
          ... on Order {
            tag
            price {
              total
            }
          }
          ... on Error {
            msg
            errorCode
          }
        }
      }
    `),
  );

  const { $toast, $i18n } = useNuxtApp();
  const result = await createOrderMutation.mutate({
    documentIds,
    tag,
  });
  const data = toastError(result);
  if (!data) return false;

  if (data.createOrder.__typename !== "Order") {
    $toast.error(`${data.createOrder.errorCode} - ${data.createOrder.msg}`);
    return false;
  }
  $toast.success(
    $i18n.t("cart.createdOrderToastMessage", {
      tag: data.createOrder.tag,
      price: moneyValueToString(data.createOrder.price.total),
    }),
  );
  return true;
};
